import axios from "axios";
import { store } from "@/store/store";
import { addToast } from "@/store/slices/uiSlice";

export const apiService = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
});

apiService.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("accessToken");

    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

apiService.interceptors.response.use(
  (response) => {
    // If backend returns a successful response with a message, display it
    if (response.data && response.data.success && response.data.message) {
      store.dispatch(addToast({ type: "success", message: response.data.message }));
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem("accessToken");
    }
    
    // Retrieve backend API message, falling back to network/axios error details
    const backendMessage = error.response?.data?.message || error.message || "A network or server error occurred.";
    store.dispatch(addToast({ type: "error", message: backendMessage }));
    
    return Promise.reject(error);
  },
);
