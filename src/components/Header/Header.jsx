import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, User, Settings, HelpCircle } from "lucide-react";
import LogoIcon from "../../assets/images/fracs_logo.png";

const getUserEmail = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user"));
    return user?.email || "";
  } catch {
    return "";
  }
};

const Header = ({ sidebarOpen, setSidebarOpen }) => {
  const email = getUserEmail();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-50 flex w-full bg-white/90 backdrop-blur-md shadow-md border-b border-gray-200">
      <div className="flex flex-grow items-center justify-between px-4 py-3 md:px-6 2xl:px-11">
        {/* Left: Logo + Title */}
        <div className="flex items-center gap-3">
          {/* Mobile Hamburger */}
          <button
            aria-controls="sidebar"
            onClick={(e) => {
              e.stopPropagation();
              setSidebarOpen(!sidebarOpen);
            }}
            className="block lg:hidden p-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <Link className="flex items-center gap-2">
            <img src={LogoIcon} alt="Logo" className="h-8 w-8 rounded-md shadow-sm" />
            <span className="text-lg font-bold tracking-tight text-gray-800">
              FRACS Dashboard
            </span>
          </Link>
        </div>

        {/* Right: User Info */}
        <div className="flex items-center gap-3 relative" ref={dropdownRef}>
          {/* Email + Dropdown Trigger */}
          <button
            className="hidden sm:flex items-center gap-1 text-sm text-gray-700 font-medium hover:text-gray-900 transition"
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            {email}
            <ChevronDown size={16} />
          </button>

          {/* Avatar */}
          <span
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-semibold shadow cursor-pointer sm:ml-0 ml-2"
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            {email ? email.charAt(0).toUpperCase() : "U"}
          </span>

          {/* Dropdown Menu */}
          {dropdownOpen && (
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
      </div>
    </header>
  );
};

export default Header;
