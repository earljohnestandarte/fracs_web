import { ChevronDown } from "lucide-react";

const getUserEmail = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user"));
    return user?.email || "";
  } catch {
    return "";
  }
};

const EmailDropdown = ({ email: propEmail }) => {
  const email = propEmail ?? getUserEmail();

  return (
    <div className="flex items-center">
      {/* xs: show small user icon or initials (use first char) */}
      <button
        className="flex items-center gap-2 text-sm text-gray-700 font-medium hover:text-gray-900 transition"
        title={email}
        aria-label="User email"
        onClick={(e) => e.preventDefault()}
      >
        <span className="sm:hidden inline-flex items-center justify-center w-7 h-7 rounded-full bg-gray-100 text-gray-700 text-xs font-semibold">{email ? email.charAt(0).toUpperCase() : 'U'}</span>

        {/* sm: show truncated email, md+: show full email */}
        <span className="hidden sm:inline-block max-w-[8rem] md:max-w-[16rem] truncate">
          <span className="text-xs sm:text-sm">{email}</span>
        </span>

        {/* optional chevron (keep small and hidden on the smallest screens) */}
        <ChevronDown className="hidden sm:inline-block w-4 h-4 text-gray-400" />
      </button>
    </div>
  );
};

export default EmailDropdown;
