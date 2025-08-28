import React, { useEffect } from "react";

const Snackbar = ({ message, type = "success", onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000); // auto hide after 3s
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = type === "success" ? "bg-green-500" : "bg-red-500";

  return (
    <div
      className={`fixed bottom-6 right-6 px-5 py-3 rounded-lg text-white shadow-lg ${bgColor} animate-slide-in`}
    >
      {message}
    </div>
  );
};

export default Snackbar;
