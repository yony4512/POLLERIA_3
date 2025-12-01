import apiClient from '../config/apiClient';

// Tipos de datos para las reclamaciones (puedes moverlos a un archivo de tipos si lo prefieres)
export interface Complaint {
  id: number;
  user_id: number;
  order_id: number | null;
  reservation_id: number | null;
  reason: string;
  status: 'pendiente' | 'en proceso' | 'atendido';
  created_at: string;
  updated_at: string;
  user_name?: string; // Opcional, si el backend lo incluye
}

/**
 * Obtiene todas las reclamaciones desde el backend.
 */
export const getAllComplaints = async (): Promise<Complaint[]> => {
  try {
    const response = await apiClient.get('/complaints');
    return response.data;
  } catch (error) {
    console.error('Error al obtener las reclamaciones:', error);
    throw error; // Re-lanzar el error para que el componente que llama pueda manejarlo
  }
};

/**
 * Obtiene una reclamación específica por su ID.
 * @param id - El ID de la reclamación.
 */
export const getComplaintById = async (id: number): Promise<Complaint> => {
  try {
    const response = await apiClient.get(`/complaints/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error al obtener la reclamación ${id}:`, error);
    throw error;
  }
};

/**
 * Actualiza el estado de una reclamación.
 * @param id - El ID de la reclamación a actualizar.
 * @param status - El nuevo estado de la reclamación.
 */
export const updateComplaintStatus = async (id: number, status: 'pendiente' | 'en proceso' | 'atendido'): Promise<Complaint> => {
  try {
    const response = await apiClient.patch(`/complaints/${id}/status`, { status });
    return response.data;
  } catch (error) {
    console.error(`Error al actualizar el estado de la reclamación ${id}:`, error);
    throw error;
  }
};
