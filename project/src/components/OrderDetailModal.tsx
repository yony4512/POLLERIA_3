import React, { useState } from 'react';
import { X, ShoppingCart, User, MapPin, Phone, Mail, Hash, Calendar, DollarSign } from 'lucide-react';
import { useNotifications } from '../contexts/NotificationContext';

// Definimos los tipos para los datos del pedido que esperamos recibir
interface OrderItem {
  name: string;
  quantity: number;
  price: number | string;
  image: string;
}

interface Order {
  id: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  total_amount: number | string;
  status: string;
  payment_method: string;
  createdAt: string;
  items: OrderItem[] | string;
}

interface OrderDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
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

const OrderDetailModal: React.FC<OrderDetailModalProps> = ({ isOpen, onClose, order }) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const { updateNotificationStatus } = useNotifications();

  const handleUpdateStatus = async () => {
    if (!order) return;

    setIsUpdating(true);
    try {
      const response = await fetch(`http://localhost:3001/api/orders/${order.id}/status`, {
        method: 'PATCH',
        headers: getHeaders(),
        credentials: 'include',
        body: JSON.stringify({ status: 'pagado' }),
      });

      if (!response.ok) {
        throw new Error('No se pudo actualizar el estado del pedido.');
      }

      // Actualiza inmediatamente el estado de las notificaciones asociadas
      updateNotificationStatus(order.id, 'order', 'pagado');

      onClose();

    } catch (error) {
      console.error("Error al actualizar el estado:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  if (!isOpen || !order) return null;

  // Función segura para normalizar 'items' y asegurar que siempre sea un array.
  const getItemsArray = (): OrderItem[] => {
    if (!order.items) {
      return [];
    }
    if (Array.isArray(order.items)) {
      return order.items;
    }
    if (typeof order.items === 'string') {
      try {
        const parsed = JSON.parse(order.items);
        // Asegurarse de que lo parseado sea realmente un array antes de devolverlo
        return Array.isArray(parsed) ? parsed : [];
      } catch (error) {
        console.error("Error al parsear los items del pedido:", error);
        return [];
      }
    }
    // Devolver un array vacío como último recurso si el tipo no es el esperado
    return [];
  };

  const items = getItemsArray();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <ShoppingCart className="text-amber-500" />
            Detalles del Pedido
          </h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto flex-grow">
          {/* Order Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            {/* Customer Details */}
            <div className="bg-gray-50 p-6 rounded-xl">
              <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2"><User size={20} /> Información del Cliente</h3>
              <div className="space-y-3 text-gray-600">
                <p className="flex items-center gap-3"><User size={16} className="text-gray-400" /> <strong>{order.customer_name}</strong></p>
                <p className="flex items-center gap-3"><Mail size={16} className="text-gray-400" /> {order.customer_email}</p>
                <p className="flex items-center gap-3"><Phone size={16} className="text-gray-400" /> {order.customer_phone}</p>
                <p className="flex items-center gap-3"><MapPin size={16} className="text-gray-400" /> {order.delivery_address}</p>
              </div>
            </div>

            {/* Order Details */}
            <div className="bg-gray-50 p-6 rounded-xl">
              <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2"><Hash size={20} /> Resumen del Pedido</h3>
              <div className="space-y-3 text-gray-600">
                <p className="flex items-center gap-3"><Hash size={16} className="text-gray-400" /> <strong>Pedido #{order.id}</strong></p>
                <p className="flex items-center gap-3"><Calendar size={16} className="text-gray-400" /> {formatDate(order.createdAt)}</p>
                <p className="flex items-center gap-3"><DollarSign size={16} className="text-gray-400" /> {order.payment_method}</p>
                <div className="flex items-center gap-3">
                    <span className={`capitalize px-3 py-1 rounded-full text-sm font-medium ${order.status === 'pagado' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {order.status}
                    </span>
                </div>
              </div>
            </div>
          </div>

          {/* Items List */}
          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Productos en el Pedido</h3>
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Producto</th>
                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Cantidad</th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Precio Unit.</th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {items.map((item, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-12 w-12">
                            <img className="h-12 w-12 rounded-lg object-cover" src={item.image} alt={item.name} />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{item.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">{item.quantity}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-500">S/. {Number(item.price).toFixed(2)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-semibold text-gray-800">S/. {(item.quantity * Number(item.price)).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50">
                    <tr>
                        <td colSpan={3} className="px-6 py-3 text-right text-sm font-medium text-gray-500">TOTAL</td>
                        <td className="px-6 py-3 text-right text-lg font-bold text-gray-900">S/. {Number(order.total_amount).toFixed(2)}</td>
                    </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
        {/* Footer with Action Button */}
        <div className="flex justify-end items-center p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
          {order.status === 'pendiente' && (
            <button 
              onClick={handleUpdateStatus}
              disabled={isUpdating}
              className="bg-green-600 text-white font-medium py-2 px-6 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isUpdating ? 'Actualizando...' : 'Marcar como Pagado'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderDetailModal;
