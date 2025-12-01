export type NotificationStatus = 'pagado' | 'pendiente' | 'confirmada' | 'cancelada';

export interface Notification {
  id: string;
  entityId: number; // ID genérico para el pedido, reserva, etc.
  entityType: 'order' | 'reservation'; // Tipo de entidad a la que se refiere
  type: 'pedido' | 'reserva' | 'pago' | 'sistema';
  title: string;
  message: string;
  customer_name: string;
  isRead: boolean;
  createdAt: string;
  status?: NotificationStatus;
  data?: any; // Para cualquier dato extra que pueda venir
}
