import React from "react";

const EventCard = ({ event, onView }) => {
  return (
    <div className="w-full max-w-full sm:max-w-sm mx-auto p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-md bg-white hover:shadow-xl transition-all duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2 sm:mb-3 gap-2 sm:gap-0">
        <h3 className="text-lg sm:text-xl font-semibold text-[#4b121e] truncate">
          {event.title}
        </h3>
        <span
          className={`px-2 sm:px-3 py-1 text-[10px] sm:text-xs rounded-full font-medium ${
            event.importance === "Major"
              ? " text-red-600"
              : event.importance === "Minor"
              ? " text-yellow-600"
              : " text-blue-600"
          }`}
        >
          {event.importance}
        </span>
      </div>

      {/* Description */}
      <p className="text-gray-600 text-[12px] sm:text-sm mb-3 line-clamp-2">
        {event.description}
      </p>

      {/* Action */}
      <button
        className="text-[#3840af] hover:underline text-sm sm:text-base font-medium"
        onClick={() => onView(event)}
      >
        View Details
      </button>
    </div>
  );
};

export default EventCard;
