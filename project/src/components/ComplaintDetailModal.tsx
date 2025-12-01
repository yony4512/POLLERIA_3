import React, { useState } from 'react';
import { X } from 'lucide-react';
import { updateComplaintStatus } from '../services/complaintService';

interface Complaint {
  id: number;
  consumer_name: string;
  consumer_lastname: string;
  consumer_dni: string;
  consumer_email: string;
  consumer_phone: string;
  consumer_address: string;
  is_minor: boolean;
  guardian_name: string | null;
  guardian_lastname: string | null;
  guardian_dni: string | null;
  complaint_type: 'reclamo' | 'queja';
  product_type: 'producto' | 'servicio';
  amount: number;
  order_number: string;
  complaint_detail: string;
  consumer_request: string;
  status: 'pendiente' | 'en proceso' | 'atendido';
  createdAt: string;
}

interface ComplaintDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  complaint: Complaint | null;
  onUpdate: () => void;
}

const DetailItem: React.FC<{ label: string; value: string | number | null | undefined }> = ({ label, value }) => (
  <div>
    <p className="text-xs text-gray-500 uppercase font-semibold">{label}</p>
    <p className="text-gray-800">{value || 'No especificado'}</p>
  </div>
);

export const ComplaintDetailModal: React.FC<ComplaintDetailModalProps> = ({ isOpen, onClose, complaint, onUpdate }) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !complaint) return null;

  const handleStatusChange = async (newStatus: 'en proceso' | 'atendido') => {
    if (!complaint) return;

    setIsUpdating(true);
    setError(null);
    try {
      await updateComplaintStatus(complaint.id, newStatus);
      onUpdate();
      onClose();
    } catch (err) {
      setError('No se pudo actualizar el estado. Inténtelo de nuevo.');
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  const capitalize = (s: string | null | undefined) => {
    if (!s) return 'No especificado';
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white rounded-2xl p-8 w-full max-w-2xl shadow-2xl animate-fade-in-up max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center border-b pb-4 mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Detalle del Reclamo #{complaint.id}</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100">
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Datos del Consumidor */}
          <section>
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">Datos del Consumidor</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DetailItem label="Nombre" value={`${complaint.consumer_name} ${complaint.consumer_lastname}`} />
              <DetailItem label="DNI" value={complaint.consumer_dni} />
              <DetailItem label="Email" value={complaint.consumer_email} />
              <DetailItem label="Teléfono" value={complaint.consumer_phone} />
              <DetailItem label="Dirección" value={complaint.consumer_address} />
              <DetailItem label="¿Es menor de edad?" value={complaint.is_minor ? 'Sí' : 'No'} />
            </div>
          </section>

          {/* Datos del Apoderado (si aplica) */}
          {complaint.is_minor && (
            <section>
              <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">Datos del Apoderado</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <DetailItem label="Nombre Apoderado" value={`${complaint.guardian_name} ${complaint.guardian_lastname}`} />
                <DetailItem label="DNI Apoderado" value={complaint.guardian_dni} />
              </div>
            </section>
          )}

          {/* Detalles del Reclamo */}
          <section>
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">Detalles del Reclamo</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DetailItem label="Tipo" value={capitalize(complaint.complaint_type)} />
              <DetailItem label="Bien Contratado" value={capitalize(complaint.product_type)} />
              <DetailItem label="Monto Reclamado" value={`S/ ${Number(complaint.amount || 0).toFixed(2)}`} />
              <DetailItem label="N° de Pedido" value={complaint.order_number} />
              <DetailItem label="Estado" value={capitalize(complaint.status)} />
              <DetailItem label="Fecha de Emisión" value={new Date(complaint.createdAt).toLocaleString()} />
            </div>
            <div className="mt-4">
              <DetailItem label="Detalle del Reclamo/Queja" value={complaint.complaint_detail} />
            </div>
            <div className="mt-4">
              <DetailItem label="Pedido del Consumidor" value={complaint.consumer_request} />
            </div>
          </section>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-end gap-4 p-6 bg-gray-50 rounded-b-2xl border-t">
          {error && <p className="text-red-500 text-sm">{error}</p>}
          
          {complaint.status !== 'atendido' && (
            <div className="flex gap-3">
              {complaint.status === 'pendiente' && (
                <button
                  onClick={() => handleStatusChange('en proceso')}
                  disabled={isUpdating}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-wait"
                >
                  {isUpdating ? 'Actualizando...' : 'Marcar en Proceso'}
                </button>
              )}
              <button
                onClick={() => handleStatusChange('atendido')}
                disabled={isUpdating}
                className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-wait"
              >
                {isUpdating ? 'Actualizando...' : 'Marcar como Atendido'}
              </button>
            </div>
          )}

          <button 
            onClick={onClose} 
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
