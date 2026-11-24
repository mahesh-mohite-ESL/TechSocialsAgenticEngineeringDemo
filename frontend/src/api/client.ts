import type { Cart, LoginResponse, Order, Product, ProductChanges, User } from "./types";

const TOKEN_KEY = "voltshop.token";

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage can be unavailable (private mode); the user just stays signed out.
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
}

async function errorMessage(response: Response): Promise<string> {
  try {
    const data: unknown = await response.json();
    if (data && typeof data === "object" && "detail" in data) {
      const detail = (data as { detail: unknown }).detail;
      if (typeof detail === "string") return detail;
      if (Array.isArray(detail)) {
        return detail.map((item: { msg?: string }) => item.msg ?? "Invalid value").join("; ");
      }
    }
  } catch {
    // Not JSON: fall through to the generic message.
  }
  return `Something went wrong (${response.status})`;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(path, {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  if (!response.ok) throw new ApiError(response.status, await errorMessage(response));
  return (await response.json()) as T;
}

export type ProductSort = "name" | "price_asc" | "price_desc";

export interface ProductFilters {
  q?: string;
  category?: string;
  sort?: ProductSort;
}

function productsPath(filters: ProductFilters): string {
  const params = new URLSearchParams();
  if (filters.q?.trim()) params.set("q", filters.q.trim());
  if (filters.category) params.set("category", filters.category);
  if (filters.sort && filters.sort !== "name") params.set("sort", filters.sort);
  const query = params.toString();
  return query ? `/api/products?${query}` : "/api/products";
}

export const api = {
  login: (email: string, password: string) =>
    apiRequest<LoginResponse>("/api/auth/login", { method: "POST", body: { email, password } }),
  me: () => apiRequest<User>("/api/auth/me"),

  listProducts: (filters: ProductFilters = {}) => apiRequest<Product[]>(productsPath(filters)),
  getProduct: (id: number) => apiRequest<Product>(`/api/products/${id}`),
  listCategories: () => apiRequest<string[]>("/api/categories"),

  getCart: (code?: string) =>
    apiRequest<Cart>(code ? `/api/cart?code=${encodeURIComponent(code)}` : "/api/cart"),
  addToCart: (productId: number, quantity = 1) =>
    apiRequest<Cart>("/api/cart/items", {
      method: "POST",
      body: { product_id: productId, quantity },
    }),
  updateCartItem: (productId: number, quantity: number) =>
    apiRequest<Cart>(`/api/cart/items/${productId}`, { method: "PATCH", body: { quantity } }),
  removeCartItem: (productId: number) =>
    apiRequest<Cart>(`/api/cart/items/${productId}`, { method: "DELETE" }),

  checkout: (discountCode?: string) =>
    apiRequest<Order>("/api/checkout", {
      method: "POST",
      body: { discount_code: discountCode || null },
    }),

  listOrders: () => apiRequest<Order[]>("/api/orders"),
  getOrder: (id: number) => apiRequest<Order>(`/api/orders/${id}`),

  adminListProducts: () => apiRequest<Product[]>("/api/admin/products"),
  adminUpdateProduct: (id: number, changes: ProductChanges) =>
    apiRequest<Product>(`/api/admin/products/${id}`, { method: "PATCH", body: changes }),
  adminCreateProduct: (product: Omit<Product, "id">) =>
    apiRequest<Product>("/api/admin/products", { method: "POST", body: product }),
};
