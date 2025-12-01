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
