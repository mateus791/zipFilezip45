const BASE = "/api/admin";

async function adminFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options?.headers ?? {}) },
    ...options,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = (data as { error?: string })?.error ?? `Erro ${res.status}`;
    throw new Error(msg);
  }
  return data as T;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  cpf: string | null;
  phone: string | null;
  balance: number;
  formattedBalance: string;
  isAdmin: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminTransaction {
  id: number;
  type: "credit" | "debit";
  amount: number;
  formattedAmount: string;
  description: string;
  counterpartyName: string | null;
  counterpartyKey: string | null;
  status: "completed" | "pending" | "failed";
  createdAt: string;
}

export interface AdminStats {
  totalUsers: number;
  totalTransactions: number;
  totalVolume: number;
  formattedVolume: string;
  newUsersToday: number;
}

export const adminApi = {
  login: (email: string, password: string) =>
    adminFetch<{ admin: AdminUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  logout: () =>
    adminFetch<{ success: boolean }>("/auth/logout", { method: "POST" }),

  me: () =>
    adminFetch<{ admin: AdminUser }>("/auth/me"),

  stats: () =>
    adminFetch<AdminStats>("/stats"),

  listUsers: (q?: string, limit = 50, offset = 0) => {
    const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
    if (q) params.set("q", q);
    return adminFetch<{ users: AdminUser[]; total: number }>(`/users?${params}`);
  },

  getUser: (id: number) =>
    adminFetch<{ user: AdminUser; transactions: AdminTransaction[] }>(`/users/${id}`),

  updateUser: (id: number, data: Partial<Pick<AdminUser, "name" | "email" | "cpf" | "phone" | "balance" | "isAdmin">>) =>
    adminFetch<{ user: AdminUser }>(`/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteUser: (id: number) =>
    adminFetch<{ success: boolean }>(`/users/${id}`, { method: "DELETE" }),
};
