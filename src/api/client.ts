import axios, { AxiosError } from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api",
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// request interceptor untuk menambahkan token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("auth_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// response interceptor untuk menangani error
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401 &&
      !error.config?.url?.includes("/auth/login")
    ) {
      // handle akses tidak sah
      localStorage.removeItem("auth_token");
      window.location.href = "/login";
    }

    if (error.response?.status === 403) {
      alert("Anda tidak memiliki izin untuk melakukan aksi ini.");
    }

    if (error.response?.status === 500) {
      alert("Terjadi kesalahan pada server. Silahkan coba lagi nanti.");
    }
    return Promise.reject(error);
  }
);

export default apiClient;
