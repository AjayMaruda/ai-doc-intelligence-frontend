"use client";

import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { removeToast, ToastMessage } from "@/store/slices/uiSlice";
import { motion, AnimatePresence } from "framer-motion";

const ToastItem = ({ toast }: { toast: ToastMessage }) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(removeToast(toast.id));
    }, 4000);
    return () => clearTimeout(timer);
  }, [toast.id, dispatch]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 50, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      className={`p-4 rounded-xl border backdrop-blur-xl shadow-lg pointer-events-auto flex items-start gap-3 bg-[#0c1024]/90 ${
        toast.type === "success"
          ? "border-emerald-500/25 text-emerald-200"
          : toast.type === "error"
            ? "border-red-500/25 text-red-200"
            : "border-teal-500/25 text-teal-200"
      }`}
    >
      <div
        className={`p-1.5 rounded-lg flex-shrink-0 flex items-center justify-center ${
          toast.type === "success"
            ? "bg-emerald-500/10 text-emerald-400"
            : toast.type === "error"
              ? "bg-red-500/10 text-red-400"
              : "bg-teal-500/10 text-teal-400"
        }`}
      >
        <i
          className={`pi ${
            toast.type === "success"
              ? "pi-check-circle"
              : toast.type === "error"
                ? "pi-exclamation-circle"
                : "pi-info-circle"
          } text-sm`}
        />
      </div>
      <div className="flex-1 text-xs font-semibold leading-relaxed pt-0.5 select-all">
        {toast.message}
      </div>
      <button
        onClick={() => dispatch(removeToast(toast.id))}
        className="text-gray-400 hover:text-white transition-colors cursor-pointer flex-shrink-0"
      >
        <i className="pi pi-times text-[10px]" />
      </button>
    </motion.div>
  );
};

export const ToastContainer = () => {
  const { toasts } = useAppSelector((state) => state.ui);

  return (
    <div className="fixed top-6 right-6 z-[999] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} />
        ))}
      </AnimatePresence>
    </div>
  );
};
