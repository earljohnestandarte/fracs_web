import React, { useState } from "react";
import { Calendar, MapPin, Clock, Tag, User, X } from "lucide-react";
import ExcuseModal from "./ExcuseModal"; // import the excuse modal

const EventModal = ({ event, onClose, setSnackbar }) => {
  const [showExcuseModal, setShowExcuseModal] = useState(false);

  if (!event) return null;

  return (
    <>
      {/* Event Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-6 relative">
          {/* Close button */}
          <button
            className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
            onClick={onClose}
          >
            <X className="w-5 h-5" />
          </button>

          {/* Title */}
          <h2 className="text-3xl font-bold text-[#4b121e] mb-6">
            {event.title}
          </h2>

          {/* Date & Time */}
          <div className="flex items-center gap-6 mb-4 text-base text-gray-700">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-gray-500" />
              {new Date(event.start_date).toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-gray-500" />
              {event.start_time} - {event.end_time}
            </div>
          </div>

          {/* Location */}
          <div className="flex items-center gap-2 mb-4 text-base text-gray-700">
            <MapPin className="w-5 h-5 text-gray-500" />
            {event.location}
          </div>

          {/* Description */}
          <p className="text-gray-600 text-base mb-6">{event.description}</p>

          {/* Audiences */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Audience</h3>

            {/* Organizations */}
            {event.audiences &&
              event.audiences.includes("organization") && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">Organizations</p>
                  <div className="flex flex-wrap gap-2">
                    {event.audiences
                      .split(",")
                      .map(aud => aud.trim())
                      .filter(aud => aud.includes("organization"))
                      .map((aud, i) => (
                        <span
                          key={i}
                          className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-sm"
                        >
                          {aud.replace(" (organization)", "")}
                        </span>
                      ))}
                  </div>
                </div>
              )}

            {/* Year Levels */}
            {event.audiences &&
              event.audiences.includes("year_level") && (
                <div className="mb-2">
                  <p className="text-xs text-gray-500 mb-1">Year Levels</p>
                  <div className="flex flex-wrap gap-2">
                    {event.audiences
                      .split(",")
                      .map(aud => aud.trim())
                      .filter(aud => aud.includes("year_level"))
                      .map((aud, i) => (
                        <span
                          key={i}
                          className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm"
                        >
                          {aud.replace(" (year_level)", "")}
                        </span>
                      ))}
                  </div>
                </div>
              )}

            {/* Programs */}
            {event.audiences &&
              event.audiences.includes("program") && (
                <div className="mb-2">
                  <p className="text-xs text-gray-500 mb-1">Programs</p>
                  <div className="flex flex-wrap gap-2">
                    {event.audiences
                      .split(",")
                      .map(aud => aud.trim())
                      .filter(aud => aud.includes("program"))
                      .map((aud, i) => (
                        <span
                          key={i}
                          className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm"
                        >
                          {aud.replace(" (program)", "")}
                        </span>
                      ))}
                  </div>
                </div>
              )}
          </div>


          {/* Footer Info */}
          <div className="flex items-center justify-between text-sm text-gray-500 border-t pt-4 mb-6">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4" />
              {event.category} • {event.organization}
            </div>
            <div className="flex items-center gap-2">
              <User className="w-4 h-4" />
              {event.created_by}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between mt-4">
            <button
              onClick={() => setShowExcuseModal(true)} // ✅ opens excuse modal
              className="px-6 py-3 rounded-xl bg-[#232443] text-white text-lg font-medium hover:bg-[#50507a] transition duration-200"
            >
              Can’t attend?
            </button>
          </div>
        </div>
      </div>

        {/* Excuse Modal */}
        {showExcuseModal && 
            <ExcuseModal
                onClose={() => setShowExcuseModal(false)}
                eventId={event.id} // pass the event ID
                organizationId={event.organization_id} // pass the organization ID
                setSnackbar={setSnackbar} // pass the snackbar setter
            />
        }
    </>
  );
};

export default EventModal;
