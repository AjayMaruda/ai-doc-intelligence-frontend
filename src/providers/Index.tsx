"use client";

import { ReduxProvider } from "./ReduxProviders";
import { QueryProvider } from "./QueryProvider";
import { AuthIntializer } from "@/components/authInitializer";
import { ToastContainer } from "@/components/ToastContainer";

interface AppProvidersProps {
  children: React.ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ReduxProvider>
      <QueryProvider>
        <AuthIntializer />
        <ToastContainer />
        {children}
      </QueryProvider>
    </ReduxProvider>
  );
}
