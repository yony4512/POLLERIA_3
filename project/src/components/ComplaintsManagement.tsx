import React, { useState, useEffect } from 'react';
import { getAllComplaints, getComplaintById } from '../services/complaintService';
import { Eye, ShieldAlert } from 'lucide-react';
import { ComplaintDetailModal } from './ComplaintDetailModal';

// Interfaz completa para el detalle
interface ComplaintDetail {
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

// Interfaz para la lista (resumen)
interface ComplaintSummary {
  id: number;
  consumer_name: string;
  consumer_lastname: string;
  complaint_type: 'reclamo' | 'queja';
  status: 'pendiente' | 'en proceso' | 'atendido';
  createdAt: string;
}

export const ComplaintsManagement: React.FC = () => {
  const [complaints, setComplaints] = useState<ComplaintSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<ComplaintDetail | null>(null);

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        setLoading(true);
        const data = await getAllComplaints();
        setComplaints(data);
        setError(null);
      } catch (err) {
        setError('No se pudo cargar la lista de reclamos.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, []);

  const handleViewDetails = async (id: number) => {
    try {
      const complaintDetails = await getComplaintById(id);
      setSelectedComplaint(complaintDetails);
      setIsModalOpen(true);
    } catch (err) {
      setError('No se pudo cargar el detalle del reclamo.');
      console.error(err);
    }
  };

  const getStatusChip = (status: string) => {
    switch (status) {
      case 'pendiente':
        return 'bg-yellow-100 text-yellow-800';
      case 'en proceso':
        return 'bg-blue-100 text-blue-800';
      case 'atendido':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-full"><p>Cargando reclamos...</p></div>;
  }

  if (error) {
    return <div className="flex justify-center items-center h-full text-red-500"><p>{error}</p></div>;
  }

  return (
    <>
      <div className="p-8 bg-gray-50 min-h-screen">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Gestión de Reclamos</h1>
        
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="min-w-full leading-normal">
            <thead>
              <tr className="border-b-2 border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                <th className="px-5 py-3">ID</th>
                <th className="px-5 py-3">Consumidor</th>
                <th className="px-5 py-3">Tipo</th>
                <th className="px-5 py-3">Fecha</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((complaint) => (
                <tr key={complaint.id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="px-5 py-4 text-sm">
                    <p className="text-gray-900 whitespace-no-wrap">#{complaint.id}</p>
                  </td>
                  <td className="px-5 py-4 text-sm">
                    <p className="text-gray-900 whitespace-no-wrap">{`${complaint.consumer_name} ${complaint.consumer_lastname}`}</p>
                  </td>
                  <td className="px-5 py-4 text-sm">
                    <p className="text-gray-900 whitespace-no-wrap capitalize">{complaint.complaint_type}</p>
                  </td>
                  <td className="px-5 py-4 text-sm">
                    <p className="text-gray-900 whitespace-no-wrap">
                      {new Date(complaint.createdAt).toLocaleDateString()}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-sm">
                    <span className={`relative inline-block px-3 py-1 font-semibold leading-tight rounded-full ${getStatusChip(complaint.status)}`}>
                      <span className="relative capitalize">{complaint.status}</span>
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm">
                    <button onClick={() => handleViewDetails(complaint.id)} className="text-gray-500 hover:text-indigo-600">
                      <Eye className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
              {complaints.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-10">
                    <div className="flex flex-col items-center text-gray-500">
                      <ShieldAlert className="w-12 h-12 mb-2" />
                      <p className="font-semibold">No se encontraron reclamos.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ComplaintDetailModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        complaint={selectedComplaint}
        onUpdate={async () => {
          try {
            setLoading(true);
            const data = await getAllComplaints();
            setComplaints(data);
            setError(null);
          } catch (err) {
            setError('No se pudo cargar la lista de reclamos.');
            console.error(err);
          } finally {
            setLoading(false);
          }
        }}
      />
    </>
  );
};
