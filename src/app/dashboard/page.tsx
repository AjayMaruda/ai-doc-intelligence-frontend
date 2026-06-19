"use client";

import { ProtectedRoute } from "@/components/authRouteProtection";
import { DashboardContent } from "@/components/DashboardContent";

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
