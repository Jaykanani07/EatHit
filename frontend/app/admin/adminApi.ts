import type { Product } from "../data/products";
import { API_URL } from "../lib/api";

/* Helpers shared by the admin pages. The login token lives in this browser only. */

const TOKEN_KEY = "eathit_admin_token";

export type AdminProduct = Product & { _id: string; position: number };

export type AdminStats = {
  productCount: number;
  notebookPages: number;
  lastChange: { name: string; at: string } | null;
  products: AdminProduct[];
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export const getToken = () => (typeof window === "undefined" ? null : window.localStorage.getItem(TOKEN_KEY));
export const setToken = (token: string) => window.localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => window.localStorage.removeItem(TOKEN_KEY);

/** Calls the backend. Sends the admin token and turns failures into readable messages. */
export async function adminFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !(init.body instanceof FormData)) headers.set("Content-Type", "application/json");

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, headers });
  } catch {
    throw new ApiError("Can't reach the backend. Make sure it is running (npm run dev in the backend folder).", 0);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error || "Something went wrong. Please try again.", res.status);
  return data as T;
}

/** The two notebook pages a flavour occupies: the 1st flavour is pages 3-4, the 2nd is 5-6, and so on. */
export const pagesFor = (position: number) => `${1 + position * 2}\u2013${2 + position * 2}`;
