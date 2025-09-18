const AvatarDropdown = ({ email, isOpen, toggleDropdown }) => {
  return (
    <div className="relative">
      <span
        className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-semibold shadow cursor-pointer sm:ml-0 ml-2"
        onClick={toggleDropdown}
      >
        {email ? email.charAt(0).toUpperCase() : "U"}
      </span>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
          <button className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-indigo-50 transition w-full text-left">
            Profile
          </button>
          <button className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-indigo-50 transition w-full text-left">
            Settings
          </button>
          <button className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-indigo-50 transition w-full text-left">
            Need Help
          </button>
          <button className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-indigo-50 transition w-full text-left">
            Logout
          </button>
        </div>
      )}
    </div>
  );
};

export default AvatarDropdown;
