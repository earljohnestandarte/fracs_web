import { useState } from "react";
import { Link } from "react-router-dom";
import EmailDropdown from "./EmailDropDown";
import NotificationDropdown from "./NotificationDropDown";
import AvatarDropdown from "./AvatarDropDown";
import LogoIcon from "../../assets/images/fracs_logo.png";

const Header = ({ email, sidebarOpen = false, setSidebarOpen = () => {} }) => {
  const [activeDropdown, setActiveDropdown] = useState(null);

  const toggleDropdown = (dropdown) => {
    setActiveDropdown(activeDropdown === dropdown ? null : dropdown);
  };

  return (
    <header className="sticky top-0 z-50 flex w-full bg-white/90 backdrop-blur-md shadow-md border-b border-gray-200">
      <div className="flex flex-grow items-center justify-between px-4 py-3 md:px-6 2xl:px-11">
        {/* Left: Logo + Hamburger */}
        <div className="flex items-center gap-3">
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

          <Link to="/" className="flex items-center gap-2">
            <img src={LogoIcon} alt="Logo" className="h-8 w-8 rounded-md shadow-sm" />
            <span className="text-lg font-bold tracking-tight text-gray-800">
              FRACS Dashboard
            </span>
          </Link>
        </div>

        {/* Right: User Info (uses separated dropdown components) */}
        <div className="flex items-center gap-4">
          <EmailDropdown email={email} />

          <NotificationDropdown
            isOpen={activeDropdown === "notification"}
            toggleDropdown={() => toggleDropdown("notification")}
          />

          <AvatarDropdown
            email={email}
            isOpen={activeDropdown === "avatar"}
            toggleDropdown={() => toggleDropdown("avatar")}
          />
        </div>
      </div>
    </header>
  );
};

export default Header;
