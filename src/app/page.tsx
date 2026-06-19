"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppSelector } from "@/store/hooks";
import { APP_ROUTES } from "@/constants/routes";
import { LABELS } from "@/constants/labels";

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, isInitialized } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (!isInitialized) return;

    if (isAuthenticated) {
      router.replace(APP_ROUTES.DASHBOARD);
    } else {
      router.replace(APP_ROUTES.LOGIN);
    }
  }, [isInitialized, isAuthenticated, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#080b16]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-xl border border-teal-500/30 flex items-center justify-center animate-spin">
          <i className="pi pi-spin pi-spinner text-teal-400 text-2xl" />
        </div>
        <p className="text-sm text-gray-400 font-medium tracking-wide animate-pulse">
          {LABELS.LOADING_MESSAGE}
        </p>
      </div>
    </div>
  );
}
