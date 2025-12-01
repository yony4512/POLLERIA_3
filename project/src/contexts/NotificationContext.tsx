import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useSocket } from './SocketContext';
import { Notification, NotificationStatus } from '../types';
import apiClient from '../config/apiClient';

const READ_NOTIFICATIONS_STORAGE_KEY = 'readNotificationIds';

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  updateNotificationStatus: (entityId: number, entityType: 'order' | 'reservation', status: NotificationStatus) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Helper para obtener el token JWT del localStorage


export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { socket, isConnected } = useSocket();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [readNotificationIds, setReadNotificationIds] = useState<Set<string>>(new Set());
  const [isStorageLoaded, setIsStorageLoaded] = useState(false);

  // Cargar IDs leídos desde localStorage al montar
  useEffect(() => {
    try {
      const storedReadIds = localStorage.getItem(READ_NOTIFICATIONS_STORAGE_KEY);
      if (storedReadIds) {
        setReadNotificationIds(new Set(JSON.parse(storedReadIds)));
      }
    } catch (error) {
      console.error("Fallo al leer desde localStorage", error);
    } finally {
      setIsStorageLoaded(true);
    }
  }, []);

  // Guardar IDs leídos en localStorage cuando cambien
  useEffect(() => {
    if (isStorageLoaded) {
      localStorage.setItem(READ_NOTIFICATIONS_STORAGE_KEY, JSON.stringify(Array.from(readNotificationIds)));
    }
  }, [readNotificationIds, isStorageLoaded]);

  const fetchHistories = useCallback(async () => {
    if (!isStorageLoaded) return;
    try {
      const [ordersRes, reservationsRes] = await Promise.all([
        apiClient.get('/orders/all'),
        apiClient.get('/reservations/all'),
      ]);

      const orders = ordersRes.data || [];
      const reservations = reservationsRes.data || [];

      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

      const orderNotifications: Notification[] = orders
        .filter((order: any) => new Date(order.createdAt) >= threeDaysAgo)
        .map((order: any) => ({
          id: `order-history-${order.id}`,
          entityId: order.id,
          entityType: 'order',
          type: 'pedido',
          title: `Pedido #${order.id} - ${order.status}`,
          message: order.items_summary || `Cliente: ${order.customer_name}`,
          customer_name: order.customer_name,
          isRead: readNotificationIds.has(`order-history-${order.id}`),
          createdAt: order.createdAt,
          status: order.status,
        }));

      const reservationNotifications: Notification[] = reservations
        .filter((res: any) => new Date(res.createdAt) >= threeDaysAgo)
        .map((res: any) => ({
          id: `reservation-history-${res.id}`,
          entityId: res.id,
          entityType: 'reservation',
          type: 'reserva',
          title: `Reserva #${res.id} - ${res.status}`,
          message: `${res.people} personas para el ${new Date(res.date).toLocaleDateString()}`,
          customer_name: res.customer_name,
          isRead: readNotificationIds.has(`reservation-history-${res.id}`),
          createdAt: res.createdAt,
          status: res.status,
        }));
        
      const combinedNotifications = [...orderNotifications, ...reservationNotifications];

      setNotifications(prev => {
        const existingIds = new Set(prev.map(n => n.id));
        const filteredHistory = combinedNotifications.filter(n => !existingIds.has(n.id));
        return [...prev, ...filteredHistory].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      });

    } catch (error) {
      console.error('Error al cargar historiales:', error);
    }
  }, [isStorageLoaded, readNotificationIds]);

  useEffect(() => {
    fetchHistories();
  }, [fetchHistories]);

  const updateNotificationStatus = useCallback((entityId: number, entityType: 'order' | 'reservation', status: NotificationStatus) => {
    setNotifications(prevNotifications =>
      prevNotifications.map(notification =>
        notification.entityId === entityId && notification.entityType === entityType
          ? { ...notification, status, title: `${entityType === 'order' ? 'Pedido' : 'Reserva'} #${entityId} - ${status}` }
          : notification
      )
    );
  }, []);

  // Escuchar notificaciones en tiempo real
  useEffect(() => {
    if (!socket || !isConnected) return;

    const handleNewNotification = (notificationFromServer: Notification) => {
      const finalNotification = { ...notificationFromServer, isRead: false };

      setNotifications(prevNotifications => {
        if (prevNotifications.some(n => n.id === finalNotification.id)) {
          return prevNotifications;
        }
        return [finalNotification, ...prevNotifications].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      });
    };

    const handleStatusUpdate = (updateData: { entityId: number; entityType: 'order' | 'reservation'; status: NotificationStatus }) => {
      updateNotificationStatus(updateData.entityId, updateData.entityType, updateData.status);
    };

    socket.on('new_notification', handleNewNotification);
    socket.on('notification_status_update', handleStatusUpdate); // Asumiendo que el backend emite este evento

    return () => {
      socket.off('new_notification', handleNewNotification);
      socket.off('notification_status_update', handleStatusUpdate);
    };
  }, [socket, isConnected, updateNotificationStatus]);

  const markAsRead = (id: string) => {
    setReadNotificationIds(prev => new Set(prev).add(id));
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, isRead: true } : n)
    );
  };

  const markAllAsRead = () => {
    const allIds = notifications.map(n => n.id);
    setReadNotificationIds(prev => new Set([...prev, ...allIds]));
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, markAllAsRead, updateNotificationStatus }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};