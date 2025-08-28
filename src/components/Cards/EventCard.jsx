import React, {useState} from "react";
import { Calendar, MapPin, Clock, Tag, User } from "lucide-react";
import Breadcrumb from "../Breadcrumbs/Breadcrumb";

const EventCard = ({ event, onView }) => {
  return (
    <div className="p-5 rounded-2xl border border-gray-200 shadow-md bg-white hover:shadow-xl transition-all duration-300">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xl font-semibold text-[#4b121e] truncate">
          {event.title}
        </h3>
        <span
          className={`px-3 py-1 text-xs rounded-full font-medium ${
            event.importance === "Major"
              ? "bg-red-100 text-red-600"
              : event.importance === "Minor"
              ? "bg-yellow-100 text-yellow-600"
              : "bg-blue-100 text-blue-600"
          }`}
        >
          {event.importance}
        </span>
      </div>

      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{event.description}</p>

      <button
        className="text-[#3840af] hover:underline text-sm"
        onClick={() => onView(event)}
      >
        View Details
      </button>
    </div>
  );
};

export default EventCard;
