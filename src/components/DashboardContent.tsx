"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/store/slices/authSlice";
import { addToast as addToastAction } from "@/store/slices/uiSlice";
import { BaseCard } from "@/components/base/BaseCard";
import { BaseButton } from "@/components/base/BaseButton";
import { getAuth } from "@/lib/authStorage";
import { jwtDecode } from "jwt-decode";
import { API_ROUTES } from "@/lib/apiRoutes";
import { APP_ROUTES } from "@/constants/routes";

interface DocumentItem {
  id: string;
  name: string;
  size: string;
  date: string;
  status: "Completed" | "Processing" | "Failed";
  progress: number;
  extractedFields: number;
}

export const DashboardContent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Get active user from auth store
  const { user, accessToken } = useAppSelector((state) => state.auth);
  const [userEmail, setUserEmail] = useState("");
  const [userName, setUserName] = useState("User");

  // Confirmation Modal and Toast States
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const addToast = (type: "success" | "error" | "info", message: string) => {
    dispatch(addToastAction({ type, message }));
  };

  const hasShownWelcome = useRef(false);
  useEffect(() => {
    if (userName && userName !== "User" && !hasShownWelcome.current) {
      addToast("success", `Welcome back, ${userName}! Session hydrated.`);
      hasShownWelcome.current = true;
    }
  }, [userName]);

  useEffect(() => {
    // 1. Try to get token from state or sessionStorage
    const token =
      accessToken ||
      (typeof window !== "undefined"
        ? sessionStorage.getItem("accessToken")
        : null);
    let email = user?.email;
    let name = "";

    if (token && token.split(".").length === 3) {
      try {
        const decoded = jwtDecode<any>(token);
        email = email || decoded?.email;
        name = decoded?.name;
      } catch (e) {
        console.error("Failed to decode token", e);
      }
    }

    // 2. Fallback to auth payload from sessionStorage
    if (!email) {
      const auth = getAuth();
      if (auth?.user?.email) {
        email = auth.user.email;
      }
    }

    // 3. Populate state and derive name if missing
    if (email) {
      setUserEmail(email);
      if (!name) {
        const localPart = email.split("@")[0];
        name = localPart
          .split(/[\._-]/)
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ");
      }
      setUserName(name);
    }
  }, [user, accessToken]);

  const userInitial = userName
    ? userName.charAt(0).toUpperCase()
    : userEmail
      ? userEmail.charAt(0).toUpperCase()
      : "";

  // Initial mock documents
  const [documents, setDocuments] = useState<DocumentItem[]>([
    {
      id: "doc-1",
      name: "Q4_Financial_Report.pdf",
      size: "2.4 MB",
      date: "2026-06-18 14:32",
      status: "Completed",
      progress: 100,
      extractedFields: 24,
    },
    {
      id: "doc-2",
      name: "Invoice_INV99012.png",
      size: "840 KB",
      date: "2026-06-19 09:15",
      status: "Completed",
      progress: 100,
      extractedFields: 12,
    },
    {
      id: "doc-3",
      name: "Employment_Agreement_Final.pdf",
      size: "1.8 MB",
      date: "2026-06-19 11:05",
      status: "Failed",
      progress: 100,
      extractedFields: 0,
    },
  ]);

  const [activeTab, setActiveTab] = useState<
    "overview" | "documents" | "settings"
  >("overview");
  const [dragOver, setDragOver] = useState(false);

  // Detail Drawer State
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem | null>(null);
  const [detailTab, setDetailTab] = useState<"fields" | "json">("fields");

  // Compute stats
  const totalDocs = documents.length;
  const completedDocs = documents.filter(
    (d) => d.status === "Completed",
  ).length;
  const processingDocs = documents.filter(
    (d) => d.status === "Processing",
  ).length;
  const totalFieldsExtracted = documents.reduce(
    (sum, d) => sum + d.extractedFields,
    0,
  );

  // Handle Logout Confirmation
  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    addToast("info", "Logging out of workspace...");
    setTimeout(() => {
      sessionStorage.removeItem("accessToken");
      sessionStorage.removeItem("auth");
      dispatch(logout());
      router.replace(APP_ROUTES.LOGIN);
    }, 800);
  };

  // Upload handlers
  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const onDragLeave = () => {
    setDragOver(false);
  };

  const processFile = (file: File) => {
    const newDocId = `doc-${Date.now()}`;
    const formattedSize =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${(file.size / 1024).toFixed(0)} KB`;

    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate(),
    ).padStart(
      2,
      "0",
    )} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    const newDoc: DocumentItem = {
      id: newDocId,
      name: file.name,
      size: formattedSize,
      date: formattedDate,
      status: "Processing",
      progress: 0,
      extractedFields: 0,
    };

    addToast("info", `Uploading and analyzing ${file.name}...`);
    setDocuments((prev) => [newDoc, ...prev]);

    // Simulate upload/processing progress
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 10;
      setDocuments((prev) =>
        prev.map((d) => {
          if (d.id === newDocId) {
            return {
              ...d,
              progress: Math.min(currentProgress, 100),
            };
          }
          return d;
        }),
      );

      if (currentProgress >= 100) {
        clearInterval(interval);
        // Transition to Completed status and simulate OCR extracted fields
        setTimeout(() => {
          setDocuments((prev) =>
            prev.map((d) => {
              if (d.id === newDocId) {
                return {
                  ...d,
                  status: "Completed",
                  extractedFields: Math.floor(Math.random() * 10) + 7,
                };
              }
              return d;
            }),
          );
          addToast("success", `${file.name} successfully analyzed!`);
        }, 800);
      }
    }, 300);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      Array.from(e.dataTransfer.files).forEach(processFile);
    }
  };

  const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      Array.from(e.target.files).forEach(processFile);
    }
  };

  const deleteDocument = (id: string) => {
    const doc = documents.find((d) => d.id === id);
    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
    if (selectedDoc?.id === id) {
      setSelectedDoc(null);
    }
    if (doc) {
      addToast("info", `${doc.name} removed from workspace.`);
    }
  };

  // Re-run simulated OCR extraction
  const reparseDocument = (doc: DocumentItem) => {
    setSelectedDoc(null);
    addToast("info", `Initiated reparsing of ${doc.name}...`);
    setDocuments((prev) =>
      prev.map((d) => {
        if (d.id === doc.id) {
          return {
            ...d,
            status: "Processing",
            progress: 0,
            extractedFields: 0,
          };
        }
        return d;
      }),
    );

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 10;
      setDocuments((prev) =>
        prev.map((d) => {
          if (d.id === doc.id) {
            return {
              ...d,
              progress: Math.min(currentProgress, 100),
            };
          }
          return d;
        }),
      );

      if (currentProgress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setDocuments((prev) =>
            prev.map((d) => {
              if (d.id === doc.id) {
                return {
                  ...d,
                  status: "Completed",
                  extractedFields: Math.floor(Math.random() * 10) + 7,
                };
              }
              return d;
            }),
          );
          addToast("success", `${doc.name} reparsed successfully.`);
        }, 800);
      }
    }, 300);
  };

  // Mock static document entity dictionary
  const getExtractedEntities = (docName: string) => {
    const name = docName.toLowerCase();
    if (name.includes("financial")) {
      return [
        { key: "Document Type", val: "Q4 Financial Report", confidence: 99 },
        { key: "Quarter Ending", val: "December 31, 2025", confidence: 98 },
        { key: "Total Revenue", val: "$14.2M USD", confidence: 99 },
        { key: "Net Income", val: "$2.8M USD", confidence: 95 },
        { key: "Operating Margin", val: "19.7%", confidence: 97 },
        { key: "Audit Firm", val: "Deloitte LLP", confidence: 99 },
        { key: "Tax Jurisdiction", val: "Delaware, US", confidence: 92 },
      ];
    } else if (name.includes("invoice")) {
      return [
        { key: "Document Type", val: "Supplier Invoice", confidence: 99 },
        { key: "Invoice Number", val: "INV-2026-99012", confidence: 99 },
        {
          key: "Vendor Name",
          val: "Apex Technology Partners LLC",
          confidence: 99,
        },
        { key: "Total Balance Due", val: "$1,452.80 USD", confidence: 99 },
        { key: "Tax Amount (8%)", val: "$107.61 USD", confidence: 98 },
        { key: "Due Date", val: "2026-07-15", confidence: 99 },
        { key: "Payment Terms", val: "Net 30", confidence: 96 },
      ];
    } else if (name.includes("agreement") || name.includes("contract")) {
      return [
        { key: "Document Type", val: "Employment Agreement", confidence: 98 },
        { key: "Employee Name", val: "John Doe", confidence: 99 },
        { key: "Role Title", val: "Senior Software Engineer", confidence: 99 },
        { key: "Base Salary", val: "$135,000 / year", confidence: 99 },
        { key: "Start Date", val: "July 1, 2026", confidence: 97 },
        {
          key: "Employer Entity",
          val: "AI Doc Intelligence Corp",
          confidence: 99,
        },
      ];
    } else {
      return [
        { key: "Document Type", val: "General Form", confidence: 95 },
        { key: "Detected Language", val: "English (US)", confidence: 98 },
        { key: "OCR Characters Count", val: "12,450", confidence: 99 },
        { key: "Metadata Confidence", val: "97.4%", confidence: 96 },
      ];
    }
  };

  const getMockJsonString = (doc: DocumentItem) => {
    const data = {
      documentId: doc.id,
      fileName: doc.name,
      fileSize: doc.size,
      processedAt: doc.date,
      status: doc.status,
      confidenceScore:
        doc.status === "Completed"
          ? doc.name.toLowerCase().includes("invoice")
            ? "99.4%"
            : "98.6%"
          : "0.0%",
      extractedData:
        doc.status === "Completed"
          ? {
              documentType: doc.name.toLowerCase().includes("invoice")
                ? "Invoice"
                : doc.name.toLowerCase().includes("financial")
                  ? "Financial Report"
                  : "Structured Document",
              fieldsCount: doc.extractedFields,
              entities: getExtractedEntities(doc.name).reduce(
                (acc: any, ent) => {
                  acc[ent.key.replace(/\s+/g, "")] = ent.val;
                  return acc;
                },
                {},
              ),
            }
          : null,
    };
    return JSON.stringify(data, null, 2);
  };

  return (
    <div className="min-h-screen bg-[#080b16] text-white flex flex-col md:flex-row font-sans relative overflow-hidden">
      {/* Decorative subtle background grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(20,184,166,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(20,184,166,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

      {/* Decorative gradient blur rings */}
      <div className="absolute top-[-20%] right-[-20%] w-[600px] h-[600px] bg-teal-500/5 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-20%] w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-[150px] pointer-events-none" />

      {/* Sidebar Navigation */}
      <motion.aside
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
        className="w-full md:w-64 border-r border-white/5 bg-[#0b0f20]/60 backdrop-blur-xl flex flex-col justify-between z-20 relative p-6 gap-6 md:h-screen"
      >
        <div className="flex flex-col gap-8">
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-teal-500/25">
              <i className="pi pi-file-edit text-white text-lg" />
            </div>
            <div>
              <h1 className="font-bold text-base tracking-wide bg-clip-text text-transparent bg-gradient-to-r from-white via-teal-100 to-teal-300">
                AI Doc Intel
              </h1>
              <span className="text-[10px] text-teal-400 font-semibold tracking-wider uppercase">
                Enterprise v1.2
              </span>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="flex flex-col gap-1.5">
            <button
              onClick={() => setActiveTab("overview")}
              className={`flex items-center gap-3.5 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                activeTab === "overview"
                  ? "bg-teal-500/10 text-teal-300 border-l-2 border-teal-500"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <i className="pi pi-chart-bar text-base" />
              Overview
            </button>
            <button
              onClick={() => setActiveTab("documents")}
              className={`flex items-center gap-3.5 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                activeTab === "documents"
                  ? "bg-teal-500/10 text-teal-300 border-l-2 border-teal-500"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <i className="pi pi-file text-base" />
              Documents
              {processingDocs > 0 && (
                <span className="ml-auto w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
              )}
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={`flex items-center gap-3.5 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                activeTab === "settings"
                  ? "bg-teal-500/10 text-teal-300 border-l-2 border-teal-500"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <i className="pi pi-cog text-base" />
              Settings
            </button>
          </nav>
        </div>

        {/* User profile & Logout */}
        <div className="flex flex-col gap-4 border-t border-white/5 pt-4">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-teal-500/20 border border-teal-500/30 flex items-center justify-center font-bold text-teal-400 text-xs uppercase">
              {userInitial || <i className="pi pi-user text-sm" />}
            </div>
            <div className="overflow-hidden flex flex-col min-w-0">
              <p className="text-xs font-bold text-gray-200 truncate">
                {userName || "User"}
              </p>
              <p className="text-[10px] text-gray-400 truncate">
                {userEmail || "Loading..."}
              </p>
            </div>
          </div>
          <BaseButton
            variant="secondary"
            className="py-2.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/40 text-red-400 hover:text-red-300 font-semibold"
            onClick={() => setShowLogoutConfirm(true)}
          >
            <i className="pi pi-sign-out mr-2 text-xs" />
            Log Out
          </BaseButton>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-10 flex flex-col gap-8 h-screen overflow-y-auto z-10 relative">
        {/* Header bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-300">
              {activeTab === "overview"
                ? "Dashboard Overview"
                : activeTab === "documents"
                  ? "Documents Repository"
                  : "System Settings"}
            </h2>
            <p className="text-sm text-gray-400">
              {activeTab === "overview"
                ? "Extract, structured entities, and analyze documents in real-time."
                : activeTab === "documents"
                  ? "Browse your processed and processing documents, view extracted parameters."
                  : "Manage API endpoints, confidence thresholds, and parser integrations."}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <BaseButton
              variant="outline"
              className="py-2.5 px-4 w-auto flex items-center gap-2"
              onClick={() => fileInputRef.current?.click()}
            >
              <i className="pi pi-upload text-sm" />
              Upload Document
            </BaseButton>
            <input
              type="file"
              ref={fileInputRef}
              onChange={onFileSelect}
              multiple
              className="hidden"
              accept=".pdf,.png,.jpg,.jpeg,.json"
            />
          </div>
        </div>

        {/* Tab content logic */}
        <AnimatePresence mode="wait">
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-8"
            >
              {/* Stats Cards grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  {
                    title: "Total Documents",
                    value: totalDocs,
                    desc: "In storage",
                    icon: "pi pi-file",
                    color: "from-teal-500 to-teal-400",
                    glow: "shadow-teal-500/10",
                  },
                  {
                    title: "Processing",
                    value: processingDocs,
                    desc: "Live OCR queuing",
                    icon: "pi pi-sync",
                    color: "from-amber-500 to-yellow-400",
                    glow: "shadow-amber-500/10",
                    animate: processingDocs > 0 ? "animate-spin" : "",
                  },
                  {
                    title: "Completed",
                    value: completedDocs,
                    desc: "Fields extracted",
                    icon: "pi pi-check-circle",
                    color: "from-emerald-500 to-green-400",
                    glow: "shadow-emerald-500/10",
                  },
                  {
                    title: "Entities Extracted",
                    value: totalFieldsExtracted,
                    desc: "JSON key-value pairs",
                    icon: "pi pi-database",
                    color: "from-cyan-500 to-blue-400",
                    glow: "shadow-cyan-500/10",
                  },
                ].map((stat, i) => (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: i * 0.05,
                      type: "spring",
                      stiffness: 100,
                    }}
                    key={stat.title}
                  >
                    <BaseCard
                      variant="glass"
                      className="p-6 relative group overflow-hidden border-white/[0.04]"
                    >
                      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-white/[0.02] to-transparent rounded-bl-full pointer-events-none" />
                      <div className="flex justify-between items-start mb-3">
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                          {stat.title}
                        </span>
                        <div
                          className={`p-2 rounded-lg bg-white/[0.04] border border-white/[0.06] text-gray-300 group-hover:text-white transition-colors`}
                        >
                          <i className={`${stat.icon} ${stat.animate || ""}`} />
                        </div>
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-200">
                          {stat.value}
                        </span>
                      </div>
                      <span className="text-[10px] text-teal-400 font-medium mt-1 inline-block">
                        {stat.desc}
                      </span>
                    </BaseCard>
                  </motion.div>
                ))}
              </div>

              {/* Upload Drop Zone & Recent Documents split layout */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Upload card */}
                <div className="lg:col-span-1">
                  <BaseCard
                    variant="glass"
                    className={`h-full flex flex-col justify-center items-center p-6 border-dashed transition-all duration-300 ${
                      dragOver
                        ? "border-teal-400/60 bg-teal-500/[0.02] scale-[1.01]"
                        : "border-white/10 hover:border-white/20"
                    }`}
                  >
                    <div
                      className="w-full h-full min-h-[220px] flex flex-col items-center justify-center text-center cursor-pointer relative"
                      onDragOver={onDragOver}
                      onDragLeave={onDragLeave}
                      onDrop={onDrop}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <motion.div
                        animate={dragOver ? { y: [-5, 5, -5] } : {}}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center mb-4 shadow-lg shadow-teal-500/5"
                      >
                        <i className="pi pi-cloud-upload text-xl" />
                      </motion.div>
                      <h3 className="text-sm font-semibold mb-1 text-gray-100">
                        Upload document to parse
                      </h3>
                      <p className="text-xs text-gray-400 max-w-[200px] mb-4">
                        Drag and drop your file here, or click to browse.
                      </p>
                      <div className="text-[10px] px-2.5 py-1 rounded bg-white/5 border border-white/5 text-gray-400">
                        Supports PDF, PNG, JPG, JPEG (Max 10MB)
                      </div>
                    </div>
                  </BaseCard>
                </div>

                {/* Documents Table list */}
                <div className="lg:col-span-2">
                  <BaseCard
                    variant="glass"
                    className="p-6 border-white/[0.04] h-full flex flex-col"
                  >
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-base font-bold text-gray-100">
                        Recent Document Feeds
                      </h3>
                      <button
                        onClick={() => setActiveTab("documents")}
                        className="text-xs text-teal-400 hover:text-teal-300 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        View All
                        <i className="pi pi-arrow-right text-[10px]" />
                      </button>
                    </div>

                    <div className="flex-1 overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-white/5 text-gray-400 font-semibold">
                            <th className="pb-3 w-[45%]">Document</th>
                            <th className="pb-3 w-[15%]">Size</th>
                            <th className="pb-3 w-[20%]">Status</th>
                            <th className="pb-3 w-[20%] text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          <AnimatePresence initial={false}>
                            {documents.slice(0, 4).map((doc) => (
                              <motion.tr
                                key={doc.id}
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="border-b border-white/5 group hover:bg-white/[0.02] transition-colors font-medium"
                              >
                                <td className="py-3.5 pr-2 font-medium max-w-[200px] truncate flex items-center gap-2">
                                  <i className="pi pi-file text-teal-400/80 text-sm" />
                                  <span
                                    onClick={() =>
                                      doc.status !== "Processing" &&
                                      setSelectedDoc(doc)
                                    }
                                    className={`truncate text-gray-200 ${doc.status !== "Processing" ? "cursor-pointer hover:text-teal-400 hover:underline" : ""}`}
                                    title={doc.name}
                                  >
                                    {doc.name}
                                  </span>
                                </td>
                                <td className="py-3.5 pr-2 text-gray-400">
                                  {doc.size}
                                </td>
                                <td className="py-3.5 pr-2">
                                  {doc.status === "Processing" ? (
                                    <div className="flex flex-col gap-1 w-24">
                                      <span className="text-[10px] text-amber-400 font-medium animate-pulse flex items-center gap-1">
                                        <i className="pi pi-spin pi-spinner text-[8px]" />
                                        Processing ({doc.progress}%)
                                      </span>
                                      <div className="w-full bg-white/5 rounded-full h-1 overflow-hidden border border-white/[0.02]">
                                        <div
                                          className="bg-amber-500 h-full rounded-full transition-all duration-300"
                                          style={{ width: `${doc.progress}%` }}
                                        />
                                      </div>
                                    </div>
                                  ) : doc.status === "Completed" ? (
                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-semibold tracking-wide">
                                      <span className="w-1 h-1 rounded-full bg-emerald-400" />
                                      Parsed ({doc.extractedFields}f)
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-semibold tracking-wide">
                                      <span className="w-1 h-1 rounded-full bg-rose-400" />
                                      Failed
                                    </span>
                                  )}
                                </td>
                                <td className="py-3.5 text-right flex items-center justify-end gap-2.5">
                                  <button
                                    onClick={() => {
                                      setSelectedDoc(doc);
                                      setDetailTab("fields");
                                    }}
                                    disabled={doc.status === "Processing"}
                                    title="Inspect Extracted Results"
                                    className="p-1.5 rounded bg-white/5 border border-white/5 text-gray-300 hover:text-teal-400 hover:border-teal-500/20 transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                                  >
                                    <i className="pi pi-eye text-[11px]" />
                                  </button>
                                  <button
                                    onClick={() => deleteDocument(doc.id)}
                                    title="Remove document"
                                    className="p-1.5 rounded bg-white/5 border border-white/5 text-gray-400 hover:text-red-400 hover:border-red-500/20 transition-all cursor-pointer"
                                  >
                                    <i className="pi pi-trash text-[11px]" />
                                  </button>
                                </td>
                              </motion.tr>
                            ))}
                          </AnimatePresence>
                          {documents.length === 0 && (
                            <tr>
                              <td
                                colSpan={4}
                                className="py-12 text-center text-gray-500 font-medium"
                              >
                                <i className="pi pi-inbox text-2xl mb-2 block" />
                                No documents in the stream.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </BaseCard>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "documents" && (
            <motion.div
              key="documents"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <BaseCard variant="glass" className="p-8 border-white/[0.04]">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-gray-100">
                    Documents Repository ({documents.length})
                  </h3>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-white/5 text-gray-400 font-semibold">
                        <th className="pb-3 w-[35%]">Name</th>
                        <th className="pb-3 w-[15%]">Size</th>
                        <th className="pb-3 w-[15%]">Upload Time</th>
                        <th className="pb-3 w-[15%]">Status</th>
                        <th className="pb-3 w-[20%] text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      <AnimatePresence initial={false}>
                        {documents.map((doc) => (
                          <motion.tr
                            key={doc.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="border-b border-white/5 group hover:bg-white/[0.02] transition-colors"
                          >
                            <td className="py-3.5 pr-2 font-medium max-w-[250px] truncate flex items-center gap-2">
                              <i className="pi pi-file text-teal-400/80 text-sm" />
                              <span
                                onClick={() =>
                                  doc.status !== "Processing" &&
                                  setSelectedDoc(doc)
                                }
                                className={`truncate text-gray-200 ${doc.status !== "Processing" ? "cursor-pointer hover:text-teal-400 hover:underline" : ""}`}
                                title={doc.name}
                              >
                                {doc.name}
                              </span>
                            </td>
                            <td className="py-3.5 pr-2 text-gray-400">
                              {doc.size}
                            </td>
                            <td className="py-3.5 pr-2 text-gray-400">
                              {doc.date}
                            </td>
                            <td className="py-3.5 pr-2">
                              {doc.status === "Processing" ? (
                                <div className="flex flex-col gap-1 w-24">
                                  <span className="text-[10px] text-amber-400 font-medium animate-pulse flex items-center gap-1">
                                    <i className="pi pi-spin pi-spinner text-[8px]" />
                                    Processing ({doc.progress}%)
                                  </span>
                                  <div className="w-full bg-white/5 rounded-full h-1 overflow-hidden border border-white/[0.02]">
                                    <div
                                      className="bg-amber-500 h-full rounded-full transition-all duration-300"
                                      style={{ width: `${doc.progress}%` }}
                                    />
                                  </div>
                                </div>
                              ) : doc.status === "Completed" ? (
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-semibold tracking-wide">
                                  <span className="w-1 h-1 rounded-full bg-emerald-400" />
                                  Parsed ({doc.extractedFields} fields)
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-semibold tracking-wide">
                                  <span className="w-1 h-1 rounded-full bg-rose-400" />
                                  Failed
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 text-right flex items-center justify-end gap-2.5">
                              <button
                                onClick={() => {
                                  setSelectedDoc(doc);
                                  setDetailTab("fields");
                                }}
                                disabled={doc.status === "Processing"}
                                className="px-3 py-1.5 rounded bg-white/5 border border-white/5 hover:border-teal-500/20 text-gray-300 hover:text-teal-400 transition-all text-[11px] font-medium flex items-center gap-1.5 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                              >
                                <i className="pi pi-eye" />
                                Inspect
                              </button>
                              <button
                                onClick={() => deleteDocument(doc.id)}
                                className="p-1.5 rounded bg-white/5 border border-white/5 text-gray-400 hover:text-red-400 hover:border-red-500/20 transition-all cursor-pointer"
                              >
                                <i className="pi pi-trash text-[11px]" />
                              </button>
                            </td>
                          </motion.tr>
                        ))}
                      </AnimatePresence>
                      {documents.length === 0 && (
                        <tr>
                          <td
                            colSpan={5}
                            className="py-16 text-center text-gray-500 font-medium"
                          >
                            <i className="pi pi-inbox text-3xl mb-2 block" />
                            No documents in the repository.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </BaseCard>
            </motion.div>
          )}

          {activeTab === "settings" && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              <BaseCard variant="glass" className="p-6 border-white/[0.04]">
                <h3 className="text-base font-bold mb-4 text-gray-100">
                  OCR Engine Settings
                </h3>
                <div className="flex flex-col gap-4">
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">
                      OCR Parser Engine
                    </label>
                    <select
                      onChange={(e) =>
                        addToast(
                          "info",
                          "OCR Parser engine switched to: " + e.target.value,
                        )
                      }
                      className="w-full bg-[#0d1120] border border-white/10 rounded px-3 py-2 text-xs focus:border-teal-500 focus:outline-none text-white"
                    >
                      <option>Tesseract OCR v5.0 (Default)</option>
                      <option>Google Cloud Document AI (Premium)</option>
                      <option>AWS Textract Engine (High Performance)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">
                      Extraction Confidence Threshold
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="50"
                        max="100"
                        defaultValue="85"
                        onChange={(e) =>
                          addToast(
                            "info",
                            "Confidence threshold set to " +
                              e.target.value +
                              "%",
                          )
                        }
                        className="flex-1 accent-teal-500 bg-white/5 border border-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
                      />
                      <span className="text-xs font-semibold text-teal-400">
                        85%
                      </span>
                    </div>
                  </div>
                </div>
              </BaseCard>

              <BaseCard variant="glass" className="p-6 border-white/[0.04]">
                <h3 className="text-base font-bold mb-4 text-gray-100">
                  Webhook Integrations
                </h3>
                <div className="flex flex-col gap-4">
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">
                      Webhook URL Endpoint
                    </label>
                    <input
                      type="text"
                      placeholder="https://api.yourdomain.com/v1/ocr-receiver"
                      className="w-full bg-[#0d1120] border border-white/10 rounded px-3 py-2 text-xs focus:border-teal-500 focus:outline-none text-gray-300 placeholder-gray-600"
                    />
                  </div>
                  <div>
                    <BaseButton
                      variant="outline"
                      className="py-2 px-4 w-auto text-xs"
                      onClick={() =>
                        addToast(
                          "success",
                          "Test webhook payload dispatched successfully!",
                        )
                      }
                    >
                      Send Test Payload
                    </BaseButton>
                  </div>
                </div>
              </BaseCard>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Slide-out details drawer */}
      <AnimatePresence>
        {selectedDoc && (
          <>
            {/* Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedDoc(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-40 cursor-pointer"
            />

            {/* Sidebar Inspector Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 26, stiffness: 220 }}
              className="fixed right-0 top-0 h-screen w-full sm:w-[480px] bg-[#090c16]/95 backdrop-blur-2xl border-l border-white/10 z-50 shadow-2xl p-6 flex flex-col justify-between overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
                <div className="flex items-center gap-2 overflow-hidden pr-4">
                  <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center flex-shrink-0">
                    <i className="pi pi-file text-sm" />
                  </div>
                  <div className="overflow-hidden">
                    <h3
                      className="text-sm font-bold text-gray-100 truncate"
                      title={selectedDoc.name}
                    >
                      {selectedDoc.name}
                    </h3>
                    <p className="text-[10px] text-gray-400">
                      {selectedDoc.size} • Uploaded {selectedDoc.date}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedDoc(null)}
                  className="p-1.5 rounded-full hover:bg-white/5 border border-transparent hover:border-white/10 text-gray-400 hover:text-white transition-all cursor-pointer flex-shrink-0"
                >
                  <i className="pi pi-times text-xs" />
                </button>
              </div>

              {/* Status Conditional Body */}
              <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-5">
                {selectedDoc.status === "Failed" ? (
                  <div className="flex flex-col items-center justify-center text-center py-12 px-4 gap-3 bg-red-500/[0.02] border border-red-500/10 rounded-xl">
                    <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center">
                      <i className="pi pi-exclamation-triangle text-xl animate-bounce" />
                    </div>
                    <h4 className="text-sm font-bold text-gray-200">
                      Parsing Failed
                    </h4>
                    <p className="text-xs text-gray-400 max-w-[280px]">
                      The AI Parser could not process this document. This
                      typically occurs when text resolution is too low, contrast
                      is poor, or the file is corrupted.
                    </p>
                    <BaseButton
                      variant="outline"
                      className="mt-2 py-2 px-4 w-auto text-xs border-red-500/30 text-red-400 hover:bg-red-500/5 hover:text-red-300"
                      onClick={() => reparseDocument(selectedDoc)}
                    >
                      Retry Parsing
                    </BaseButton>
                  </div>
                ) : (
                  <>
                    {/* Confidence score Dial / Header Card */}
                    <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04] flex items-center justify-between gap-4">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-teal-400 tracking-wider">
                          AI Accuracy Score
                        </span>
                        <h4 className="text-xl font-black text-white mt-0.5">
                          {selectedDoc.name.toLowerCase().includes("invoice")
                            ? "99.4%"
                            : "98.6%"}
                        </h4>
                        <p className="text-[10px] text-emerald-400 mt-1 flex items-center gap-1 font-medium">
                          <span className="w-1 h-1 rounded-full bg-emerald-500" />
                          Passed Threshold Validation
                        </p>
                      </div>

                      {/* Circular Dashoffset SVG Loader Dial */}
                      <div className="relative w-16 h-16 flex items-center justify-center flex-shrink-0">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle
                            cx="32"
                            cy="32"
                            r="28"
                            stroke="rgba(255,255,255,0.03)"
                            strokeWidth="3.5"
                            fill="transparent"
                          />
                          <circle
                            cx="32"
                            cy="32"
                            r="28"
                            stroke="url(#tealGradient)"
                            strokeWidth="3.5"
                            fill="transparent"
                            strokeDasharray="175.8"
                            strokeDashoffset={
                              175.8 -
                              (175.8 *
                                (selectedDoc.name
                                  .toLowerCase()
                                  .includes("invoice")
                                  ? 99.4
                                  : 98.6)) /
                                100
                            }
                            strokeLinecap="round"
                          />
                          <defs>
                            <linearGradient
                              id="tealGradient"
                              x1="0%"
                              y1="0%"
                              x2="100%"
                              y2="100%"
                            >
                              <stop offset="0%" stopColor="#14b8a6" />
                              <stop offset="100%" stopColor="#06b6d4" />
                            </linearGradient>
                          </defs>
                        </svg>
                        <span className="absolute text-[10px] font-bold text-gray-200">
                          99%
                        </span>
                      </div>
                    </div>

                    {/* Tabs switcher */}
                    <div className="flex border-b border-white/5">
                      <button
                        onClick={() => setDetailTab("fields")}
                        className={`flex-1 pb-2.5 text-xs font-semibold tracking-wide transition-all border-b-2 cursor-pointer ${
                          detailTab === "fields"
                            ? "border-teal-500 text-teal-400 font-bold"
                            : "border-transparent text-gray-400 hover:text-white"
                        }`}
                      >
                        Structured Fields
                      </button>
                      <button
                        onClick={() => setDetailTab("json")}
                        className={`flex-1 pb-2.5 text-xs font-semibold tracking-wide transition-all border-b-2 cursor-pointer ${
                          detailTab === "json"
                            ? "border-teal-500 text-teal-400 font-bold"
                            : "border-transparent text-gray-400 hover:text-white"
                        }`}
                      >
                        JSON Schema
                      </button>
                    </div>

                    {/* Tab panels */}
                    <div className="flex-1">
                      {detailTab === "fields" ? (
                        <div className="flex flex-col gap-3.5">
                          {getExtractedEntities(selectedDoc.name).map(
                            (entity) => (
                              <div
                                key={entity.key}
                                className="group p-3 rounded-lg bg-white/[0.01] border border-white/[0.03] hover:border-white/[0.06] hover:bg-white/[0.02] transition-all flex flex-col gap-1.5"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                                    {entity.key}
                                  </span>
                                  <span
                                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                                      entity.confidence >= 97
                                        ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                                        : "bg-amber-500/10 border border-amber-500/20 text-amber-400"
                                    }`}
                                  >
                                    {entity.confidence}% Conf.
                                  </span>
                                </div>
                                <input
                                  type="text"
                                  defaultValue={entity.val}
                                  readOnly
                                  className="w-full bg-transparent border-none text-xs text-gray-200 font-medium p-0 focus:outline-none truncate cursor-default select-all"
                                />
                              </div>
                            ),
                          )}
                        </div>
                      ) : (
                        <div className="relative rounded-xl overflow-hidden bg-[#05070e] border border-white/5 p-4 max-h-[420px] overflow-y-auto">
                          <pre className="text-[10px] text-cyan-400/90 font-mono leading-relaxed select-all">
                            <code>{getMockJsonString(selectedDoc)}</code>
                          </pre>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Actions Footer */}
              <div className="border-t border-white/5 pt-4 mt-4 flex flex-col gap-2.5">
                {selectedDoc.status === "Completed" && (
                  <BaseButton
                    variant="primary"
                    className="py-3 font-semibold"
                    onClick={() => {
                      // Simulates quick save/approve validation action
                      setSelectedDoc(null);
                    }}
                  >
                    Validate & Approve Data
                  </BaseButton>
                )}
                {selectedDoc.status === "Completed" && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <BaseButton
                      variant="secondary"
                      className="py-2.5 border-white/5 text-gray-300 hover:border-teal-500/25"
                      onClick={() => reparseDocument(selectedDoc)}
                    >
                      Reparse
                    </BaseButton>
                    <BaseButton
                      variant="secondary"
                      className="py-2.5 bg-red-500/5 hover:bg-red-500/10 text-red-400 border-red-500/10 hover:border-red-500/20"
                      onClick={() => deleteDocument(selectedDoc.id)}
                    >
                      Delete File
                    </BaseButton>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Logout Confirmation Dialog */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <>
            {/* Modal Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogoutConfirm(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-[2px] z-[90] cursor-pointer"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", duration: 0.35 }}
              className="fixed inset-0 flex items-center justify-center z-[100] p-4 pointer-events-none"
            >
              <div className="w-full max-w-sm bg-[#0b0f20]/90 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl pointer-events-auto flex flex-col gap-4 text-center">
                <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mx-auto mb-1">
                  <i className="pi pi-sign-out text-lg" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-100">
                    Confirm Sign Out
                  </h3>
                  <p className="text-xs text-gray-400 mt-2 max-w-[280px] mx-auto leading-relaxed">
                    Are you sure you want to log out of your Document
                    Intelligence workspace? Any active upload session will be
                    lost.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <BaseButton
                    variant="secondary"
                    className="py-2.5 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 text-gray-300 font-semibold"
                    onClick={() => setShowLogoutConfirm(false)}
                  >
                    Cancel
                  </BaseButton>
                  <BaseButton
                    className="py-2.5 bg-gradient-to-r from-red-600 via-rose-600 to-red-500 hover:from-red-500 hover:to-rose-500 text-white font-bold shadow-lg shadow-red-600/15"
                    onClick={confirmLogout}
                  >
                    Log Out
                  </BaseButton>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
