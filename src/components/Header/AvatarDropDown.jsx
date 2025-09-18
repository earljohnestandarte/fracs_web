import { Link } from "react-router-dom";
import { LogOut, User, Settings, HelpCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useState } from "react"; 
const AvatarDropdown = ({ email, isOpen, toggleDropdown }) => {

  const handleLogout = () => {
    
  }

  return (
    <div className="relative">
      <span
        className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-semibold shadow cursor-pointer sm:ml-0 ml-2"
        onClick={toggleDropdown}
      >
        {email ? email.charAt(0).toUpperCase() : "U"}
      </span>

      {isOpen && (
        <div className="absolute right-0 mt-50 w-44 sm:w-48 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden z-50">
          <Link
            to="/profile"
            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-indigo-50 transition"
            onClick={() => setDropdownOpen(false)}
          >
            <User size={16} /> My Profile
          </Link>
          <Link
            to="/settings"
            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-indigo-50 transition"
            onClick={() => setDropdownOpen(false)}
          >
            <Settings size={16} /> Settings
          </Link>
          <Link
            to="/help"
            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-indigo-50 transition"
            onClick={() => setDropdownOpen(false)}
          >
            <HelpCircle size={16} /> Need Help
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-4 py-2 text-gray-700 hover:bg-red-50 hover:text-red-600 transition"
          >
            <LogOut size={16} /> Log Out
          </button>
        </div>
      )}
    </div>
  );
};

export default AvatarDropdown;
