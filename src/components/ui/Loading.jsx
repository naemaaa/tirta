// src/components/ui/Loading.jsx
import React from "react";

export function LoadingSpinner({ size = "md", color = "blue", className = "" }) {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-8 h-8",
    lg: "w-12 h-12",
    xl: "w-16 h-16",
  };

  const colorClasses = {
    blue: "text-blue-600",
    white: "text-white",
    gray: "text-gray-500",
  };

  return (
    <svg
      className={`animate-spin ${sizeClasses[size] || sizeClasses.md} ${
        colorClasses[color] || colorClasses.blue
      } ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

export function LoadingScreen({ message = "Memuat data sistem...", submessage = "Mohon tunggu sebentar" }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4 select-none">
      <div className="flex flex-col items-center max-w-xs text-center">
        {/* Animated pulsing Logo */}
        <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-3xl font-black shadow-xl shadow-blue-500/20 animate-pulse mb-6 relative">
          T
          {/* Subtle ring animation */}
          <div className="absolute -inset-2 border-2 border-blue-500/35 rounded-[20px] animate-ping opacity-75"></div>
        </div>

        {/* Spinner */}
        <LoadingSpinner size="lg" className="mb-4" />

        {/* Loading Text */}
        <h3 className="font-bold text-gray-800 text-base tracking-tight mt-2">
          {message}
        </h3>
        <p className="text-xs text-gray-400 mt-1">
          {submessage}
        </p>
      </div>
    </div>
  );
}
