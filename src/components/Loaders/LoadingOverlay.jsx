import React from "react";

export default function LoadingOverlay({ visible = false, title = "Loading", subtitle = "Please wait…" }) {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="flex flex-col items-center gap-4 p-6 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
        <div className="text-center">
          <h3 className="text-white text-lg font-semibold">{title}</h3>
          <p className="text-sm text-white/80">{subtitle}</p>
        </div>
        <div className="w-12 h-12 border-4 border-t-transparent rounded-full animate-spin border-white/60" />
      </div>
    </div>
  );
}
