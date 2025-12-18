import axios from "axios";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Auth endpoints
export const authApi = {
  login: async (email: string, password: string) => {
    const response = await api.post("/auth/login", { email, password });
    return response.data.data;
  },
  register: async (email: string, password: string, name: string) => {
    const response = await api.post("/auth/register", {
      email,
      password,
      name,
    });
    return response.data.data;
  },
};

// Helper to convert snake_case to camelCase
const toCamelCase = (obj: any): any => {
  if (Array.isArray(obj)) {
    return obj.map(toCamelCase);
  } else if (obj !== null && typeof obj === "object") {
    return Object.keys(obj).reduce((result, key) => {
      const camelKey = key.replace(/_([a-z])/g, (_, letter) =>
        letter.toUpperCase()
      );
      result[camelKey] = toCamelCase(obj[key]);
      return result;
    }, {} as any);
  }
  return obj;
};

// Files endpoints
export const filesApi = {
  getAll: async (page = 1, limit = 10, search = "") => {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (search) params.append("search", search);
    const response = await api.get(`/files?${params}`);
    return {
      files: toCamelCase(response.data.data),
      ...response.data.pagination,
    };
  },
  getRecent: async (limit = 5) => {
    const response = await api.get(`/files/recent?limit=${limit}`);
    return toCamelCase(response.data.data);
  },
  getById: async (id: string) => {
    const response = await api.get(`/files/${id}`);
    return toCamelCase(response.data.data);
  },
  create: async (title: string, content: string) => {
    const response = await api.post(
      `/files?title=${encodeURIComponent(title)}`,
      content,
      {
        headers: { "Content-Type": "text/plain" },
      }
    );
    return toCamelCase(response.data.data);
  },
  update: async (id: string, title: string, content: string) => {
    const response = await api.put(
      `/files/${id}?title=${encodeURIComponent(title)}`,
      content,
      {
        headers: { "Content-Type": "text/plain" },
      }
    );
    return toCamelCase(response.data.data);
  },
  delete: async (id: string) => {
    const response = await api.delete(`/files/${id}`);
    return toCamelCase(response.data.data);
  },
};

// Trash endpoints
export const trashApi = {
  getAll: async () => {
    const response = await api.get("/files/trash");
    return toCamelCase(response.data.data);
  },
  restore: async (id: string) => {
    const response = await api.post(`/files/trash/${id}/restore`);
    return toCamelCase(response.data.data);
  },
  restoreAll: async () => {
    const response = await api.post("/files/trash/restore-all");
    return toCamelCase(response.data.data);
  },
  permanentDelete: async (id: string) => {
    const response = await api.delete(`/files/trash/${id}`);
    return toCamelCase(response.data.data);
  },
  emptyTrash: async () => {
    const response = await api.delete("/files/trash");
    return toCamelCase(response.data.data);
  },
};

export default api;
