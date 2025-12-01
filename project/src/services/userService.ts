import { User } from '../types/User';

const API_URL = 'http://localhost:3001/api/users';

// Helper para manejar las respuestas de la API y los errores de forma centralizada
const handleResponse = async (response: Response) => {
  const contentType = response.headers.get('content-type');
  if (!response.ok) {
    let errorData;
    if (contentType && contentType.includes('application/json')) {
      errorData = await response.json();
    } else {
      errorData = { message: await response.text() };
    }
    console.error('[userService] Error en respuesta:', errorData);
    throw new Error(errorData.message || 'Ocurrió un error en la solicitud a la API');
  }

  // Si la respuesta es 204 No Content, no intentamos parsear JSON
  if (response.status === 204) {
    return null;
  }

  return response.json();
};

// Helper para obtener el token JWT del localStorage
const getAuthToken = () => {
  const token = localStorage.getItem('authToken');
  if (!token) {
    console.warn('[userService] No se encontró token JWT en localStorage');
  }
  return token;
};

// Helper para obtener los headers con Authorization
const getHeaders = () => {
  const token = getAuthToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

export const getUsers = async (): Promise<User[]> => {
  console.log('[userService] getUsers: Enviando petición GET a', API_URL);
  const response = await fetch(API_URL, {
    headers: getHeaders(),
    credentials: 'include',
  });
  const data = await handleResponse(response);
  return data.users || [];
};

// El backend espera 'name', 'email' y 'password'.
export const createUser = async (userData: { name: string; email: string; password?: string }): Promise<User> => {
  console.log('[userService] createUser: Enviando petición POST a', API_URL, 'con', userData);
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(userData),
    credentials: 'include',
  });
  return handleResponse(response);
};

export const updateUser = async (userId: string, updates: { name: string }): Promise<User> => {
  console.log('[userService] updateUser: Enviando petición PUT a', `${API_URL}/${userId}`, 'con', updates);
  const response = await fetch(`${API_URL}/${userId}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(updates),
    credentials: 'include',
  });
  return handleResponse(response);
};

export const updateUserStatus = async (userId: string, status: 'active' | 'inactive'): Promise<User> => {
  console.log('[userService] updateUserStatus: Enviando petición PATCH a', `${API_URL}/${userId}/status`, 'con', status);
  const response = await fetch(`${API_URL}/${userId}/status`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify({ status }),
    credentials: 'include',
  });
  return handleResponse(response);
};

export const deleteUser = async (userId: string): Promise<{ success: true }> => {
  console.log('[userService] deleteUser: Enviando petición DELETE a', `${API_URL}/${userId}`);
  const response = await fetch(`${API_URL}/${userId}`, {
    method: 'DELETE',
    headers: getHeaders(),
    credentials: 'include',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: response.statusText }));
    console.error('[userService] Error al eliminar usuario:', errorData);
    throw new Error(errorData.message || 'No se pudo eliminar el usuario');
  }

  return { success: true };
};
