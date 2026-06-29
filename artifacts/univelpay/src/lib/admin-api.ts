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
  kycStatus: string;
  kycRejectionReason: string | null;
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
  kycPending: number;
}

export interface KycRequest {
  id: number;
  userId: number;
  userName: string;
  userEmail: string;
  userCpf: string | null;
  kycStatus: string;
  kycRejectionReason: string | null;
  frontDocData: string;
  backDocData: string;
  selfieData: string;
  submittedAt: string;
  reviewedAt: string | null;
}

export interface PixProvider {
  id: number;
  name: string;
  slug: string;
  baseUrl: string;
  clientId: string;
  clientSecret: string;
  webhookSecret: string;
  isActive: boolean;
  environment: string;
  createdAt: string;
  updatedAt: string;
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

  listKyc: () =>
    adminFetch<{ requests: KycRequest[] }>("/kyc"),

  approveKyc: (userId: number) =>
    adminFetch<{ success: boolean; kycStatus: string }>(`/kyc/${userId}/approve`, { method: "PUT" }),

  rejectKyc: (userId: number, reason: string) =>
    adminFetch<{ success: boolean; kycStatus: string }>(`/kyc/${userId}/reject`, {
      method: "PUT",
      body: JSON.stringify({ reason }),
    }),

  listPixProviders: () =>
    adminFetch<{ providers: PixProvider[] }>("/pix-providers"),

  createPixProvider: (data: { name: string; slug: string; baseUrl: string; clientId: string; clientSecret: string; webhookSecret: string; environment: string }) =>
    adminFetch<{ provider: Partial<PixProvider> }>("/pix-providers", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updatePixProvider: (id: number, data: Partial<PixProvider>) =>
    adminFetch<{ provider: Partial<PixProvider> }>(`/pix-providers/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deletePixProvider: (id: number) =>
    adminFetch<{ success: boolean }>(`/pix-providers/${id}`, { method: "DELETE" }),
};
