import { Link, useNavigate } from "react-router-dom";
import { LogOut, User, Settings, HelpCircle } from "lucide-react";

const AvatarDropdown = ({ email, isOpen, toggleDropdown }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    // Close dropdown then navigate
    toggleDropdown();
    navigate("/login", { replace: true });
  };

  return (
    <div className="relative">
      <span
        className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-semibold shadow cursor-pointer sm:ml-0 ml-2"
        onClick={toggleDropdown}
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        {email ? email.charAt(0).toUpperCase() : "U"}
      </span>

      {isOpen && (
        <div
          className="absolute right-0 top-full mt-2 w-44 sm:w-48 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden z-50"
          role="menu"
          aria-hidden={!isOpen}
        >
          <Link
            to="/profile"
            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-indigo-50 transition"
            onClick={() => toggleDropdown()}
          >
            <User size={16} /> My Profile
          </Link>
          <Link
            to="/settings"
            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-indigo-50 transition"
            onClick={() => toggleDropdown()}
          >
            <Settings size={16} /> Settings
          </Link>
          <Link
            to="/help"
            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-indigo-50 transition"
            onClick={() => toggleDropdown()}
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
