export type Status = "active" | "inactive";
export type PoStatus = "draft" | "ordered" | "received" | "cancelled";
export interface User {
  id: number;
  name: string;
  email: string;
}
export interface Item {
  id: number;
  sku: string;
  name: string;
  category: string;
  unit: string;
  purchase_price: string;
  current_stock: number;
  minimum_stock: number;
  status: Status;
  is_low_stock: boolean;
}
export interface Supplier {
  id: number;
  code: string;
  name: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: string;
  status: Status;
}
export interface PoLine {
  id?: number;
  item_id: number;
  item?: Item;
  quantity: number;
  unit_price: string | number;
  line_total: string | number;
}
export interface PurchaseOrder {
  id: number;
  po_number: string;
  supplier_id: number;
  supplier?: Supplier;
  order_date: string;
  status: PoStatus;
  notes?: string;
  subtotal: string;
  received_at?: string;
  items_count?: number;
  items?: PoLine[];
}
export type MovementType =
  "purchase_receipt" | "adjustment_in" | "adjustment_out";
export interface StockMovement {
  id: number;
  item_id: number;
  item?: Item;
  type: MovementType;
  quantity: number;
  stock_before: number;
  stock_after: number;
  reference?: string;
  notes?: string;
  created_at: string;
}
export interface PageMeta {
  current_page: number;
  last_page: number;
  total: number;
}
export interface Paginated<T> {
  data: T[];
  meta: PageMeta;
}
export interface DashboardData {
  summary: {
    total_items: number;
    low_stock_items: number;
    active_suppliers: number;
    open_purchase_orders: number;
  };
  low_stock_items: Item[];
  recent_purchase_orders: PurchaseOrder[];
  recent_stock_movements: StockMovement[];
}
