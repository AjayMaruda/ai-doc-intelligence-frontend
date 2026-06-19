"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, Variants } from "framer-motion";
import { BaseInput } from "@/components/base/BaseInput";
import { BaseButton } from "@/components/base/BaseButton";
import { BaseCard } from "@/components/base/BaseCard";
import { BaseAlert } from "@/components/base/BaseAlert";
import { BaseCheckbox } from "@/components/base/BaseCheckbox";
import { useLogin } from "@/hooks/useLogin";
import { loginSchema, LoginValues } from "@/schemas/login.schema";
import { useAppDispatch } from "@/store/hooks";
import { loginSuccess } from "@/store/slices/authSlice";
import { saveAuth } from "@/lib/authStorage";
import { jwtDecode } from "jwt-decode";
import { AuthResponse } from "@/types/auth.types";

export const LoginForm = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const loginMutation = useLogin();
  const [rememberMe, setRememberMe] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Generate background particles once
  const particles = useMemo(() => {
    return Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      size: Math.random() * 3 + 1.5, // sizes from 1.5px to 4.5px
      left: Math.random() * 100, // %
      top: Math.random() * 100, // %
      duration: Math.random() * 20 + 15, // duration from 15s to 35s
      delay: Math.random() * -30, // start animation in progress
      drift: Math.random() * 8 - 4, // drift horizontally by -4vw to 4vw
    }));
  }, []);

  // Generate floating abstract document configurations once for "doc-intelligence" theme
  const floatingDocs = useMemo(() => [
    {
      id: 1,
      x: "10vw",
      y: "15vh",
      rotate: -12,
      animate: {
        y: ["15vh", "18vh", "15vh"],
        rotate: [-12, -8, -12],
      },
      duration: 7.5,
      width: "120px",
      height: "165px",
      glowColor: "border-teal-500/15 bg-teal-950/5 shadow-teal-500/5",
      lineColor: "bg-teal-500/20",
      accentColor: "bg-teal-500/10 border-teal-500/25"
    },
    {
      id: 2,
      x: "78vw",
      y: "52vh",
      rotate: 14,
      animate: {
        y: ["52vh", "49vh", "52vh"],
        rotate: [14, 18, 14],
      },
      duration: 9,
      width: "125px",
      height: "170px",
      glowColor: "border-emerald-500/15 bg-emerald-950/5 shadow-emerald-500/5",
      lineColor: "bg-emerald-500/20",
      accentColor: "bg-emerald-500/10 border-emerald-500/25"
    },
    {
      id: 3,
      x: "74vw",
      y: "12vh",
      rotate: -8,
      animate: {
        y: ["12vh", "14vh", "12vh"],
        rotate: [-8, -11, -8],
      },
      duration: 6.8,
      width: "115px",
      height: "155px",
      glowColor: "border-cyan-500/10 bg-cyan-950/5 shadow-cyan-500/5",
      lineColor: "bg-cyan-500/15",
      accentColor: "bg-cyan-500/10 border-cyan-500/20"
    }
  ], []);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (data: LoginValues) => {
    loginMutation.mutate(data, {
      onSuccess: (response: AuthResponse) => {
        const token = response.data?.token;
        if (!token) return;

        let user = { id: 0, email: "" };
        try {
          const decoded = jwtDecode<any>(token);
          user = {
            id: Number(decoded.userId || decoded.id || 0),
            email: decoded.email || decoded.sub || "",
          };
        } catch (e) {
          console.error("Failed to decode token on login", e);
        }

        sessionStorage.setItem("accessToken", token);
        saveAuth({
          user,
          accessToken: token,
        });
        dispatch(
          loginSuccess({
            user,
            accessToken: token,
          }),
        );
        router.push("/dashboard");
      },
    });
  };

  // Stagger animation container for form fields
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.1,
      },
    },
  };

  // Individual form item animation variant
  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 110,
        damping: 15,
      },
    },
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-[#0c1020] via-[#080b16] to-[#03050a] px-4 relative overflow-hidden font-sans">
      {/* Decorative background grid pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(20,184,166,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(20,184,166,0.04)_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Decorative background glow circles - animated */}
      <motion.div
        animate={{
          scale: [1, 1.15, 1],
          x: [0, 20, 0],
          y: [0, -20, 0],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-teal-500/10 rounded-full blur-[120px] pointer-events-none"
      />
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
          x: [0, -25, 0],
          y: [0, 25, 0],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none"
      />

      {/* Floating abstract document wireframes - representing AI document intelligence */}
      {mounted && floatingDocs.map((doc) => (
        <motion.div
          key={doc.id}
          animate={doc.animate}
          transition={{
            duration: doc.duration,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className={`absolute rounded-xl border p-3 flex flex-col gap-2.5 backdrop-blur-[2.5px] pointer-events-none hidden md:flex shadow-lg ${doc.glowColor}`}
          style={{
            width: doc.width,
            height: doc.height,
            left: doc.x,
            top: doc.y,
            rotate: doc.rotate,
          }}
        >
          {/* Wireframe document headers and rows */}
          <div className={`w-1/2 h-1.5 rounded ${doc.lineColor}`} />
          <div className={`w-full h-1 rounded opacity-60 ${doc.lineColor}`} />
          <div className={`w-5/6 h-1 rounded opacity-60 ${doc.lineColor}`} />
          {/* Simulated scanning bounding box */}
          <div className={`w-4/5 h-4.5 rounded border flex items-center px-1.5 ${doc.accentColor}`}>
            <div className={`w-2.5 h-1 rounded opacity-80 ${doc.lineColor}`} />
          </div>
          <div className={`w-full h-1 rounded opacity-60 ${doc.lineColor}`} />
          <div className={`w-2/3 h-1 rounded opacity-60 ${doc.lineColor}`} />
          {/* Node check */}
          <div className="flex items-center gap-1.5 mt-auto">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/40 border border-emerald-500/60 animate-pulse" />
            <div className={`w-1/3 h-1 rounded opacity-50 ${doc.lineColor}`} />
          </div>
        </motion.div>
      ))}

      {/* Scanning laser beam */}
      {mounted && (
        <motion.div
          animate={{
            y: ["0vh", "95vh", "0vh"],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-teal-500/20 to-transparent blur-[0.5px] pointer-events-none"
        />
      )}

      {/* Slow-drifting network background particles */}
      {mounted &&
        particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full bg-teal-400/20 blur-[0.5px] pointer-events-none"
            style={{
              width: p.size,
              height: p.size,
              left: `${p.left}%`,
              top: `${p.top}%`,
            }}
            animate={{
              y: ["0vh", "-100vh"],
              x: ["0vw", `${p.drift}vw`],
              opacity: [0, 0.7, 0],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              ease: "linear",
              delay: p.delay,
            }}
          />
        ))}

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className="w-full max-w-md z-10"
      >
        <BaseCard
          title="Welcome Back"
          subtitle="Sign in to access your document workspace"
          icon="pi pi-shield"
          className="shadow-2xl shadow-teal-950/20 border border-white/[0.08]"
        >
          {/* Global Error message */}
          {loginMutation.isError && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <BaseAlert
                type="danger"
                title="Authentication Failed"
                message={
                  (loginMutation.error as any)?.response?.data?.message ||
                  loginMutation.error?.message ||
                  "Invalid credentials. Please verify and try again."
                }
                className="mb-6"
              />
            </motion.div>
          )}

          {/* Form */}
          <motion.form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Email input */}
            <motion.div variants={itemVariants}>
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <BaseInput
                    id={field.name}
                    value={field.value || ""}
                    onChange={(e) => field.onChange(e.target.value)}
                    label="Email Address"
                    icon="pi pi-envelope"
                    required
                    error={errors.email?.message}
                  />
                )}
              />
            </motion.div>

            {/* Password input */}
            <motion.div variants={itemVariants}>
              <Controller
                name="password"
                control={control}
                render={({ field }) => (
                  <BaseInput
                    id={field.name}
                    value={field.value || ""}
                    onChange={(e) => field.onChange(e.target.value)}
                    label="Password"
                    type="password"
                    icon="pi pi-lock"
                    toggleMask
                    required
                    error={errors.password?.message}
                  />
                )}
              />
            </motion.div>

            {/* Submit button */}
            <motion.div
              variants={itemVariants}
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              className="pt-2"
            >
              <BaseButton
                type="submit"
                label="Sign In"
                loading={loginMutation.isPending}
              />
            </motion.div>

            {/* Register footer option */}
            <motion.div
              variants={itemVariants}
              className="text-center text-xs text-gray-500 pt-4 border-t border-white/[0.05]"
            >
              Don't have an account?{" "}
              <a
                href="#register"
                className="text-teal-400 hover:text-teal-300 font-semibold transition-colors duration-150 hover:underline"
              >
                Create an account
              </a>
            </motion.div>
          </motion.form>
        </BaseCard>
      </motion.div>
    </div>
  );
};
