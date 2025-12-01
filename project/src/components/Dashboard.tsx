import React, { useState, useEffect, useCallback } from 'react';
import { Package, Users, Bell, DollarSign } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { Product } from '../types/Product';
import { User } from '../types/User';

interface DashboardProps {
  setCurrentView: (view: string) => void;
}

// Helper para obtener el token JWT del localStorage
const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

// Helper para obtener los headers con Authorization
const getHeaders = () => {
  const token = getAuthToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

export const Dashboard: React.FC<DashboardProps> = ({ setCurrentView }) => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [productCount, setProductCount] = useState(0);
  const [cashierCount, setCashierCount] = useState(0);
  const [salesToday, setSalesToday] = useState(0);
  const [pendingToday, setPendingToday] = useState(0);

  const fetchData = useCallback(async () => {
    try {
      const productsResponse = await fetch('http://localhost:3001/api/products', {
        headers: getHeaders(),
        credentials: 'include'
      });
      const productsPayload = await productsResponse.json();
      if (productsResponse.ok && productsPayload.products) {
        setProductCount(productsPayload.products.filter((p: Product) => p.available).length);
      }

      if (user?.role === 'admin') {
        const usersResponse = await fetch('http://localhost:3001/api/users', {
          headers: getHeaders(),
          credentials: 'include'
        });
        const usersPayload = await usersResponse.json();
        if (usersResponse.ok && usersPayload.users) {
          setCashierCount(usersPayload.users.filter((u: User) => u.role === 'cashier' && u.status === 'active').length);
        }
      }

      // Calcular ventas y pendientes de hoy
      const ordersResp = await fetch(
        user?.role === 'admin'
          ? 'http://localhost:3001/api/orders/all'
          : 'http://localhost:3001/api/orders/my-orders',
        {
          headers: getHeaders(),
          credentials: 'include'
        }
      );
      if (ordersResp.ok) {
        const orders = await ordersResp.json();
        const today = new Date();
        let sales = 0;
        let pend = 0;
        orders.forEach((o: any) => {
          const created = new Date(o.createdAt);
          const isToday =
            created.getDate() === today.getDate() &&
            created.getMonth() === today.getMonth() &&
            created.getFullYear() === today.getFullYear();
          if (isToday) {
            if (o.status === 'pagado') sales += Number(o.total_amount);
            else pend += 1;
          }
        });
        // Redondear a 2 decimales
        setSalesToday(Math.round(sales * 100) / 100);
        setPendingToday(pend);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    }
  }, [user?.role]);

  // Primera llamada y cuando cambia el rol
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Refrescar en tiempo real ante nuevos pedidos o cambios de estado
  useEffect(() => {
    if (!socket) return;
    const refresh = () => {
      fetchData();
    };
    socket.on('new_order', refresh);
    socket.on('order_status_update', refresh);
    return () => {
      socket.off('new_order', refresh);
      socket.off('order_status_update', refresh);
    };
  }, [socket, fetchData]);

  const stats = [
    {
      title: 'Productos Activos',
      value: productCount.toString(),
      change: '',
      icon: Package,
      color: 'bg-blue-500',
    },
    {
      title: 'Ventas Hoy',
      value: `S/ ${salesToday.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      change: '',
      icon: DollarSign,
      color: 'bg-green-500',
    },
    {
      title: 'Pedidos Pendientes',
      value: pendingToday.toString(),
      change: '',
      icon: Bell,
      color: 'bg-amber-500',
    },
    ...(user?.role === 'admin' ? [{
      title: 'Cajeros Activos',
      value: cashierCount.toString(),
      change: '',
      icon: Users,
      color: 'bg-purple-500',
    }] : []),
  ];

  const recentActivity = [
    { id: 1, action: 'Nuevo pedido #1234', time: 'Hace 2 min', type: 'pedido' },
    { id: 2, action: 'Producto actualizado: Pollo a la Brasa', time: 'Hace 5 min', type: 'producto' },
    { id: 3, action: 'Reserva confirmada mesa #5', time: 'Hace 10 min', type: 'reserva' },
    { id: 4, action: 'Pago procesado S/ 85.50', time: 'Hace 15 min', type: 'pago' },
  ];

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          ¡Bienvenido, {user?.name}!
        </h1>
        <p className="text-gray-600">
          Aquí tienes un resumen de tu pollería hoy, {new Date().toLocaleDateString('es-PE', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className={`${stat.color} p-3 rounded-xl`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                {stat.change && (
                  <span className="text-green-600 text-sm font-semibold bg-green-50 px-2 py-1 rounded-full">
                    {stat.change}
                  </span>
                )}
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</h3>
              <p className="text-gray-600 text-sm">{stat.title}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Actividad Reciente</h2>
          <div className="space-y-4">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-center space-x-4 p-3 hover:bg-gray-50 rounded-xl transition-colors">
                <div className={`w-2 h-2 rounded-full ${activity.type === 'pedido' ? 'bg-blue-500' :
                  activity.type === 'producto' ? 'bg-green-500' :
                  activity.type === 'reserva' ? 'bg-purple-500' : 'bg-amber-500'
                }`} />
                <div className="flex-1">
                  <p className="text-gray-900 font-medium">{activity.action}</p>
                  <p className="text-gray-500 text-sm">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Acciones Rápidas</h2>
          <div className="space-y-3">
            <button 
              onClick={() => setCurrentView('productos')}
              className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white p-4 rounded-xl font-semibold hover:from-amber-600 hover:to-orange-600 transition-all duration-200">
              Nuevo Producto
            </button>
            <button className="w-full bg-blue-50 text-blue-700 p-4 rounded-xl font-semibold hover:bg-blue-100 transition-colors cursor-not-allowed opacity-75">
              Ver Pedidos
            </button>
            {user?.role === 'admin' && (
              <button 
                onClick={() => setCurrentView('cajeros')}
                className="w-full bg-green-50 text-green-700 p-4 rounded-xl font-semibold hover:bg-green-100 transition-colors">
                Agregar Cajero
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};