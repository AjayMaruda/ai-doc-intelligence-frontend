import { API_ROUTES } from "@/lib/apiRoutes";
import { apiService } from "./apiService";

import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
} from "@/types/auth.types";

export const authService = {
  login: async (payload: LoginRequest): Promise<AuthResponse> => {
    const response = await apiService.post(API_ROUTES.LOGIN, payload);
    return response.data;
  },

  register: async (payload: RegisterRequest): Promise<AuthResponse> => {
    const response = await apiService.post(API_ROUTES.REGISTER, payload);
    return response.data;
  },
};
