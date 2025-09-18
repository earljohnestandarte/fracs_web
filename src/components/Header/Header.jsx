import { useState } from "react";
import EmailDropdown from "./EmailDropDown";
import NotificationDropdown from "./NotificationDropDown";
import AvatarDropdown from "./AvatarDropDown";

const Header = ({ email }) => {
  const [activeDropdown, setActiveDropdown] = useState(null);

  const toggleDropdown = (dropdown) => {
    setActiveDropdown(activeDropdown === dropdown ? null : dropdown);
  };

  return (
    <header className="flex items-center justify-between px-6 py-4 bg-white shadow-sm font-poppins">
      <div className="text-lg font-semibold text-gray-800">FRACS</div>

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
    </header>
  );
};

export default Header;
