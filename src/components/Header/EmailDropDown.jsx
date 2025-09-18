import { ChevronDown } from "lucide-react";


const getUserEmail = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user"));
    return user?.email || "";
  } catch {
    return "";
  }
};


const EmailDropdown = () => {

    const email = getUserEmail();
    return (
    <button
      className="hidden sm:flex items-center gap-1 text-sm text-gray-700 font-medium hover:text-gray-900 transition cursor-default"
      disabled
    >
      {email}
    </button>
  );
};

export default EmailDropdown;
