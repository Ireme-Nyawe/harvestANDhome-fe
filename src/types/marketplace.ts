export type PaginatedList<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type Category = {
  id: string;
  name: string;
  description?: string;
};

export type Product = {
  id: string;
  seller: string;
  category: string;
  category_name?: string;
  seller_name?: string;
  name: string;
  description?: string;
  price: string;
  stock: number;
  images?: string[];
  created_at: string;
  updated_at: string;
};

export type Harvest = {
  id: string;
  product: string;
  quantity: number;
  date: string;
};

export type OrderStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "ASSIGNED" | "COMPLETED";

export type CartItem = {
  id: string;
  product: string;
  product_name: string;
  quantity: number;
  unit_price: string;
  subtotal: string;
};

export type OrderDeliverer = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  status: string;
};

export type Order = {
  id: string;
  buyer: string;
  seller: string;
  address: string;
  phone: string;
  date: string;
  status: OrderStatus;
  total_amount: string;
  buyer_confirmed: boolean;
  deliverer_confirmed: boolean;
  cart_items: CartItem[];
  deliverer: OrderDeliverer | null;
};

export type DeliveryStatus = "ASSIGNED" | "ON_WAY" | "DELIVERED" | "REJECTED";

export type Delivery = {
  id: string;
  order: string;
  deliverer: string;
  assigned_time: string;
  status: DeliveryStatus;
};

export type SalesSummary = {
  completed_orders: number;
  total_sales: string;
};
