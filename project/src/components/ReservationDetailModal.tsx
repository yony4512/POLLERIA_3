import React, { useState } from 'react';
import { X, User, Mail, Phone, Calendar, Clock, Users, Hash } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

// Tipos para los datos de la reserva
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

interface ReservationDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  reservation: Reservation | null;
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

const ReservationDetailModal: React.FC<ReservationDetailModalProps> = ({ isOpen, onClose, reservation }) => {
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdateStatus = async (newStatus: 'confirmada' | 'cancelada') => {
    if (!reservation) return;

    setIsUpdating(true);
    try {
      const response = await fetch(`http://localhost:3001/api/reservations/${reservation.id}/status`, {
        method: 'PATCH',
        headers: getHeaders(),
        credentials: 'include',
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error('No se pudo actualizar el estado de la reserva.');
      }
      
      // Aquí podrías actualizar el estado global si es necesario, por ahora solo cerramos.
      onClose();
      window.location.reload(); // Recargar para ver los cambios

    } catch (error) {
      console.error("Error al actualizar el estado:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  if (!isOpen || !reservation) return null;

  const formatDate = (dateString: string) => {
    // La fecha puede venir como 'YYYY-MM-DD' o un string ISO completo.
    // new Date() puede manejar ambos formatos sin problema.
    const date = new Date(dateString);
    return format(date, "EEEE, dd 'de' MMMM 'de' yyyy", { locale: es });
  };

  const formatTime = (timeString: string) => {
    // Asumimos que la hora viene como HH:MM:SS
    const [hours, minutes] = timeString.split(':');
    const date = new Date();
    date.setHours(parseInt(hours, 10));
    date.setMinutes(parseInt(minutes, 10));
    return format(date, 'hh:mm a');
  };

  const getStatusChip = (status: string) => {
    switch (status) {
      case 'confirmada':
        return 'bg-green-100 text-green-800';
      case 'cancelada':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <Calendar className="text-indigo-500" />
            Detalles de la Reserva
          </h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto flex-grow">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Customer Details */}
            <div className="bg-gray-50 p-6 rounded-xl">
              <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2"><User size={20} /> Información del Cliente</h3>
              <div className="space-y-3 text-gray-600">
                <p className="flex items-center gap-3"><User size={16} className="text-gray-400" /> <strong>{reservation.customer_name}</strong></p>
                <p className="flex items-center gap-3"><Mail size={16} className="text-gray-400" /> {reservation.customer_email}</p>
                <p className="flex items-center gap-3"><Phone size={16} className="text-gray-400" /> {reservation.customer_phone}</p>
              </div>
            </div>

            {/* Reservation Details */}
            <div className="bg-gray-50 p-6 rounded-xl">
              <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2"><Hash size={20} /> Resumen de la Reserva</h3>
              <div className="space-y-3 text-gray-600">
                <p className="flex items-center gap-3"><Hash size={16} className="text-gray-400" /> <strong>Reserva #{reservation.id}</strong></p>
                <p className="flex items-center gap-3"><Calendar size={16} className="text-gray-400" /> {formatDate(reservation.date)}</p>
                <p className="flex items-center gap-3"><Clock size={16} className="text-gray-400" /> {formatTime(reservation.time)}</p>
                <p className="flex items-center gap-3"><Users size={16} className="text-gray-400" /> {reservation.people} personas</p>
                <div className="flex items-center gap-3 pt-1">
                    <span className={`capitalize px-3 py-1 rounded-full text-sm font-medium ${getStatusChip(reservation.status)}`}>
                        {reservation.status}
                    </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer with Action Buttons */}
        <div className="flex justify-end items-center p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl gap-3">
          {reservation.status === 'pendiente' && (
            <>
              <button 
                onClick={() => handleUpdateStatus('cancelada')}
                disabled={isUpdating}
                className="bg-red-600 text-white font-medium py-2 px-5 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {isUpdating ? '...' : 'Cancelar'}
              </button>
              <button 
                onClick={() => handleUpdateStatus('confirmada')}
                disabled={isUpdating}
                className="bg-green-600 text-white font-medium py-2 px-5 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {isUpdating ? '...' : 'Confirmar'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReservationDetailModal;