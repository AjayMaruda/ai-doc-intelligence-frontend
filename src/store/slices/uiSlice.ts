import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}

interface UiState {
  theme: "light" | "dark";
  sidebarOpen: boolean;
  toasts: ToastMessage[];
}

const initialState: UiState = {
  theme: "light",
  sidebarOpen: false,
  toasts: [],
};

export const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === "light" ? "dark" : "light";
    },
    setTheme: (state, action: PayloadAction<"light" | "dark">) => {
      state.theme = action.payload;
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload;
    },
    addToast: (state, action: PayloadAction<{ type: "success" | "error" | "info"; message: string }>) => {
      const id = Math.random().toString(36).substring(2, 9);
      state.toasts.push({ id, type: action.payload.type, message: action.payload.message });
    },
    removeToast: (state, action: PayloadAction<string>) => {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const { toggleTheme, setTheme, toggleSidebar, setSidebarOpen, addToast, removeToast } =
  uiSlice.actions;
export default uiSlice.reducer;
