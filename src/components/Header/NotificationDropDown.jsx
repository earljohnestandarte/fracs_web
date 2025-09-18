import { useState } from "react";
import { Bell, Info, AlertTriangle, CheckCircle } from "lucide-react";

const NotificationDropdown = ({ isOpen, toggleDropdown }) => {
  // Example data
  const notifications = [
    {
      id: 1,
      type: "info",
      title: "System Update",
      message: "Your dashboard was updated successfully.",
    },
    {
      id: 2,
      type: "warning",
      title: "Password Expiring",
      message: "Your password will expire in 5 days.",
    },
    {
      id: 3,
      type: "success",
      title: "New Message",
      message: "You have received a new message from Admin.",
    },
  ];

  const getIcon = (type) => {
    switch (type) {
      case "info":
        return <Info size={20} className="text-blue-500" />;
      case "warning":
        return <AlertTriangle size={20} className="text-yellow-500" />;
      case "success":
        return <CheckCircle size={20} className="text-green-500" />;
      default:
        return <Info size={20} className="text-gray-400" />;
    }
  };

  return (
    <div className="relative">
      {/* Bell Icon */}
      <button
        onClick={toggleDropdown}
        className="flex items-center justify-center w-9 h-9 rounded-full hover:bg-gray-100 transition"
      >
        <Bell size={22} className="text-gray-700" />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
          <div className="p-3 border-b text-sm font-semibold text-gray-700">
            Notifications
          </div>

          <div className="max-h-72 overflow-y-auto">
            {notifications.map((notif) => (
              <div
              key={notif.id}
              className="flex items-center gap-3 px-4 py-3 border-b border-b-gray-200 last:border-none hover:bg-gray-50 transition"
            >
              {/* Icon */}
              <div className="flex-shrink-0 flex items-center justify-center">
                {getIcon(notif.type)}
              </div>

              {/* Text Content */}
              <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-800">
                  {notif.title}
                </span>
                <span className="text-xs text-gray-500">{notif.message}</span>
              </div>
            </div>

            ))}
          </div>

          <div className="p-2 border-t text-center">
            <button className="text-sm text-indigo-600 hover:text-indigo-800 font-medium">
              View all
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
