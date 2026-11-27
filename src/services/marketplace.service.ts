import { backendApiRequest } from "@/lib/api";
import type {
  Category,
  Delivery,
  Harvest,
  Order,
  PaginatedList,
  Product,
  SalesSummary,
} from "@/types/marketplace";

function queryString(params: Record<string, string | number | undefined>) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") search.set(key, String(value));
  });
  const result = search.toString();
  return result ? `?${result}` : "";
}

async function allPages<T>(loadPage: (page: number) => Promise<PaginatedList<T>>) {
  const results: T[] = [];
  let pageNumber = 1;
  while (true) {
    const page = await loadPage(pageNumber);
    results.push(...page.results);
    if (!page.next || results.length >= page.count) return results;
    pageNumber += 1;
  }
}

export const marketplaceService = {
  categories(params: { search?: string; ordering?: string; page?: number } = {}) {
    return backendApiRequest<PaginatedList<Category>>(`catalog/categories/${queryString(params)}`);
  },
  allCategories(params: { search?: string; ordering?: string } = {}) {
    return allPages((page) => marketplaceService.categories({ ...params, page }));
  },
  products(params: {
    search?: string;
    category?: string;
    seller?: string;
    ordering?: string;
    page?: number;
  } = {}) {
    return backendApiRequest<PaginatedList<Product>>(`catalog/products/${queryString(params)}`);
  },
  allProducts(params: { search?: string; category?: string; seller?: string; ordering?: string } = {}) {
    return allPages((page) => marketplaceService.products({ ...params, page }));
  },
  product(id: string) {
    return backendApiRequest<Product>(`catalog/products/${encodeURIComponent(id)}`);
  },
  createProduct(input: Pick<Product, "category" | "name" | "price"> & Partial<Pick<Product, "seller" | "description" | "stock">>) {
    return backendApiRequest<Product>("catalog/products", {
      method: "POST",
      body: JSON.stringify(input),
      headers: { "Content-Type": "application/json" },
    });
  },
  updateProduct(id: string, input: Partial<Pick<Product, "seller" | "category" | "name" | "description" | "price" | "stock">>) {
    return backendApiRequest<Product>(`catalog/products/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(input),
      headers: { "Content-Type": "application/json" },
    });
  },
  deleteProduct(id: string) {
    return backendApiRequest<void>(`catalog/products/${encodeURIComponent(id)}`, { method: "DELETE" });
  },
  uploadProductImage(id: string, image: File) {
    const body = new FormData();
    body.append("image", image);
    return backendApiRequest<Product>(`catalog/products/${encodeURIComponent(id)}/upload_image`, {
      method: "POST",
      body,
    });
  },
  removeProductImage(id: string, index: number) {
    return backendApiRequest<Product>(`catalog/products/${encodeURIComponent(id)}/remove_image`, {
      method: "POST",
      body: JSON.stringify({ index }),
      headers: { "Content-Type": "application/json" },
    });
  },
  createCategory(input: Pick<Category, "name"> & Partial<Pick<Category, "description">>) {
    return backendApiRequest<Category>("catalog/categories", {
      method: "POST",
      body: JSON.stringify(input),
      headers: { "Content-Type": "application/json" },
    });
  },
  updateCategory(id: string, input: Partial<Pick<Category, "name" | "description">>) {
    return backendApiRequest<Category>(`catalog/categories/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(input),
      headers: { "Content-Type": "application/json" },
    });
  },
  deleteCategory(id: string) {
    return backendApiRequest<void>(`catalog/categories/${encodeURIComponent(id)}`, { method: "DELETE" });
  },
  harvests(params: { search?: string; product?: string; date?: string; ordering?: string; page?: number } = {}) {
    return backendApiRequest<PaginatedList<Harvest>>(`catalog/harvests/${queryString(params)}`);
  },
  allHarvests(params: { product?: string; date?: string; ordering?: string } = {}) {
    return allPages((page) => marketplaceService.harvests({ ...params, page }));
  },
  createHarvest(input: { product: string; quantity: number }) {
    return backendApiRequest<Harvest>("catalog/harvests", {
      method: "POST",
      body: JSON.stringify(input),
      headers: { "Content-Type": "application/json" },
    });
  },
  orders(params: { status?: string; seller?: string; buyer?: string; ordering?: string; page?: number } = {}) {
    return backendApiRequest<PaginatedList<Order>>(`commerce/orders/${queryString(params)}`);
  },
  allOrders(params: { status?: string; seller?: string; buyer?: string; ordering?: string } = {}) {
    return allPages((page) => marketplaceService.orders({ ...params, page }));
  },
  checkout(input: { seller: string; address: string; phone?: string; items: Array<{ product: string; quantity: number }> }) {
    return backendApiRequest<Order>("commerce/orders/checkout", {
      method: "POST",
      body: JSON.stringify(input),
      headers: { "Content-Type": "application/json" },
    });
  },
  acceptOrder(id: string) {
    return backendApiRequest<Order>(`commerce/orders/${encodeURIComponent(id)}/accept`, { method: "POST" });
  },
  rejectOrder(id: string) {
    return backendApiRequest<Order>(`commerce/orders/${encodeURIComponent(id)}/reject`, { method: "POST" });
  },
  assignOrder(id: string, deliverer: string) {
    return backendApiRequest<Order>(`commerce/orders/${encodeURIComponent(id)}/assign`, {
      method: "POST",
      body: JSON.stringify({ deliverer }),
      headers: { "Content-Type": "application/json" },
    });
  },
  confirmReceipt(id: string) {
    return backendApiRequest<Order>(`commerce/orders/${encodeURIComponent(id)}/confirm_receipt`, { method: "POST" });
  },
  salesSummary() {
    return backendApiRequest<SalesSummary>("commerce/orders/sales_summary");
  },
  deliveries(params: { status?: string; ordering?: string; page?: number } = {}) {
    return backendApiRequest<PaginatedList<Delivery>>(`delivery/deliveries/${queryString(params)}`);
  },
  allDeliveries(params: { status?: string; ordering?: string } = {}) {
    return allPages((page) => marketplaceService.deliveries({ ...params, page }));
  },
  markOnWay(id: string) {
    return backendApiRequest<Delivery>(`delivery/deliveries/${encodeURIComponent(id)}/on_way`, { method: "POST" });
  },
  markDelivered(id: string) {
    return backendApiRequest<Delivery>(`delivery/deliveries/${encodeURIComponent(id)}/delivered`, { method: "POST" });
  },
  rejectDelivery(id: string) {
    return backendApiRequest<Delivery>(`delivery/deliveries/${encodeURIComponent(id)}/reject`, { method: "POST" });
  },
};
