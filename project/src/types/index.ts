export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'cajero';
  createdAt: string;
  avatar?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'menu' | 'complementos' | 'bebidas' | 'combos';
  image: string;
  available: boolean;
  createdAt: string;
}

export interface Notification {
  id: string;
  entityId: number; // ID genérico para el pedido, reserva, etc.
  entityType: 'order' | 'reservation'; // Tipo de entidad a la que se refiere
  customer_name: string; // Nombre del cliente para mostrar en la UI
  title: string;
  message: string;
  type: 'pedido' | 'reserva' | 'pago' | 'sistema';
  isRead: boolean;
  createdAt: string;
  status: string; // Estado del pedido (pendiente, pagado, etc.)
  targetRole?: 'admin' | 'cajero' | 'both';
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
}