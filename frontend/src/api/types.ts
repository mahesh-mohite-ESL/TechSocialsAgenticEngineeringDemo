// Shapes returned by the VoltShop API. All money values are whole paise (₹1 = 100 paise).

export interface User {
  id: number;
  email: string;
  name: string;
  is_admin: boolean;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  price_paise: number;
  stock: number;
}

export interface CartLine {
  product_id: number;
  name: string;
  unit_price_paise: number;
  quantity: number;
  line_total_paise: number;
  stock: number;
}

export interface Cart {
  items: CartLine[];
  subtotal_paise: number;
  discount_code: string | null;
  discount_paise: number;
  total_paise: number;
}

export interface OrderItem {
  product_id: number;
  product_name: string;
  unit_price_paise: number;
  quantity: number;
  line_total_paise: number;
}

export interface Order {
  id: number;
  created_at: string;
  status: string;
  subtotal_paise: number;
  discount_code: string | null;
  discount_paise: number;
  total_paise: number;
  items: OrderItem[];
}

export type ProductChanges = Partial<Omit<Product, "id">>;
