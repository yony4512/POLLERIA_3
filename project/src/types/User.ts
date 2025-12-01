export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'cashier';
  status: 'active' | 'inactive';
  createdAt: string; // ISO date string
  password?: string;
}
