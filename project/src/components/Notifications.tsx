import React, { useState, useMemo } from 'react';
import { Bell, CheckCircle, AlertCircle, DollarSign, Calendar, Package } from 'lucide-react';
import { Notification } from '../types'; // Asegúrate que la ruta a types es correcta y usa la interfaz actualizada
import { useNotifications } from '../contexts/NotificationContext';
import OrderDetailModal from './OrderDetailModal';
import ReservationDetailModal from './ReservationDetailModal';
import apiClient from '../config/apiClient'; // Importar apiClient

// Interfaces para los detalles (pueden moverse a un archivo de tipos si se reutilizan)
interface Order {
  id: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  total_amount: number;
  status: string;
  payment_method: string;
  createdAt: string;
  items: any[];
}

interface Reservation {
  id: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  date: string;
  time: string;
  people: number;
  status: 'pendiente' | 'confirmada' | 'cancelada';
  createdAt: string;
}

export const Notifications: React.FC = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  const [filter, setFilter] = useState<'all' | 'unread' | 'read' | 'pending'>('all');
  const [isOrderDetailOpen, setOrderDetailOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isReservationDetailOpen, setReservationDetailOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);

  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.entityId || !notification.entityType) {
      console.error('Notificación inválida: falta entityId o entityType', notification);
      return;
    }

    const { entityId, entityType } = notification;

    try {
      if (entityType === 'order') {
        const response = await apiClient.get<Order>(`/orders/${entityId}`);
        setSelectedOrder(response.data);
        setOrderDetailOpen(true);
      } else if (entityType === 'reservation') {
        const response = await apiClient.get<Reservation>(`/reservations/${entityId}`);
        setSelectedReservation(response.data);
        setReservationDetailOpen(true);
      }
    } catch (error) {
      console.error(`Error al cargar detalles de ${entityType} con ID ${entityId}:`, error);
      // Opcional: Mostrar un mensaje de error al usuario
    }

    if (!notification.isRead) {
      markAsRead(notification.id);
    }
  };

  const filteredNotifications = useMemo(() => notifications.filter(notification => {
    if (filter === 'read') return notification.isRead;
    if (filter === 'unread') return !notification.isRead;

    if (filter === 'pending') return notification.status === 'pendiente';
    return true; // for 'all'
  }), [notifications, filter]);

  const pendingCount = useMemo(() => notifications.filter(n => n.status === 'pendiente').length, [notifications]);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'pedido': return <Package className="w-5 h-5 text-blue-600" />;
      case 'reserva': return <Calendar className="w-5 h-5 text-purple-600" />;
      case 'pago': return <DollarSign className="w-5 h-5 text-green-600" />;
      case 'sistema': return <AlertCircle className="w-5 h-5 text-amber-600" />;
      default: return <Bell className="w-5 h-5 text-gray-600" />;
    }
  };

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    if (diffInMinutes < 1) return 'Hace un momento';
    if (diffInMinutes < 60) return `Hace ${diffInMinutes} min`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `Hace ${diffInHours}h`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `Hace ${diffInDays}d`;
  };

  const getEmptyStateMessage = () => {
    switch (filter) {
      case 'all': return { title: 'No hay notificaciones', body: 'Las notificaciones aparecerán aquí cuando se generen' };
      case 'unread': return { title: 'No hay notificaciones sin leer', body: '¡Buen trabajo! Estás al día.' };
      case 'read': return { title: 'No hay notificaciones leídas', body: 'Las notificaciones que leas aparecerán aquí.' };

      case 'pending': return { title: 'No hay pedidos pendientes', body: 'Las notificaciones de pedidos pendientes aparecerán aquí.' };
      default: return { title: 'No hay notificaciones', body: 'Cambia el filtro para ver otras notificaciones' };
    }
  };
  const emptyState = getEmptyStateMessage();

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Notificaciones
            {unreadCount > 0 && (
              <span className="ml-3 inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                {unreadCount} nuevas
              </span>
            )}
          </h1>
          <p className="text-gray-600">Mantente al día con las actividades del sistema</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllAsRead} className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-3 rounded-xl font-semibold hover:from-amber-600 hover:to-orange-600 transition-all duration-200 flex items-center space-x-2">
            <CheckCircle className="w-5 h-5" />
            <span>Marcar todas como leídas</span>
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 mb-6">
        <div className="flex flex-wrap gap-4">
          {[
            { key: 'all', label: 'Todas', count: notifications.length },
            { key: 'unread', label: 'No leídas', count: unreadCount },
            { key: 'read', label: 'Leídas', count: notifications.length - unreadCount },
            { key: 'pending', label: 'Pendientes', count: pendingCount },
          ].map(filterOption => (
            <button key={filterOption.key} onClick={() => setFilter(filterOption.key as any)} className={`px-4 py-2 rounded-xl font-medium transition-colors ${filter === filterOption.key ? 'bg-amber-100 text-amber-800' : 'text-gray-600 hover:bg-gray-100'}`}>
              {filterOption.label} ({filterOption.count})
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filteredNotifications.map(notification => (
          <div
            key={notification.id}
            onClick={() => handleNotificationClick(notification)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && handleNotificationClick(notification)}
            className={`bg-white rounded-2xl shadow-lg border p-6 hover:shadow-xl cursor-pointer transition-all duration-300 ${
              !notification.isRead 
                ? 'border-amber-400 animate-pulse-glow' 
                : 'border-gray-100'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4 flex-1">
                <div className={`p-3 rounded-xl ${!notification.isRead ? 'bg-white shadow-sm' : 'bg-gray-50'}`}>
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className={`text-lg font-semibold ${!notification.isRead ? 'text-gray-900' : 'text-gray-700'}`}>
                      {`${notification.title}, por ${notification.customer_name}`}
                    </h3>
                    {!notification.isRead && (<div className="w-2 h-2 bg-amber-500 rounded-full"></div>)}
                  </div>
                  <p className="text-gray-600 mb-3">{notification.message}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">{getTimeAgo(notification.createdAt)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredNotifications.length === 0 && (
        <div className="text-center py-12">
          <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">
            {emptyState.title}
          </h3>
          <p className="text-gray-500">{emptyState.body}</p>
        </div>
      )}

      <OrderDetailModal 
        isOpen={isOrderDetailOpen} 
        onClose={() => setOrderDetailOpen(false)} 
        order={selectedOrder} 
      />

      <ReservationDetailModal 
        isOpen={isReservationDetailOpen}
        onClose={() => setReservationDetailOpen(false)}
        reservation={selectedReservation}
      />
    </div>
  );
};