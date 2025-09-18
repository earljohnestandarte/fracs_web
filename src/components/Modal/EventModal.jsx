import React, { useState } from "react";
import { Calendar, MapPin, Clock, Tag, User, X } from "lucide-react";
import ExcuseModal from "./ExcuseModal";
import ScannerModal from "./ScannerModal";

const EventModal = ({ event, onClose, setSnackbar, roleId }) => {
  const [showExcuseModal, setShowExcuseModal] = useState(false);
  const [showScanner, setShowScanner] = useState(false)

  const currentDate = new Date();

  const year = currentDate.getFullYear();
  const month = String(currentDate.getMonth() + 1).padStart(2, '0');
  const day = String(currentDate.getDate()).padStart(2, '0');

  const hours = currentDate.getHours().toString().padStart(2, '0');
  const minutes = currentDate.getMinutes().toString().padStart(2, '0');
  const seconds = currentDate.getSeconds().toString().padStart()

  const formattedDate = `${year}-${month}-${day}`;
  const formattedTime = `${hours}-${minutes}-${seconds}`;

  console.log(`Date Now: ${formattedDate} \n Time Now: ${formattedTime}`);

  if (!event) return null;
  console.log(event)

  const audienceGroups = [
    { key: "organization", label: "Organizations", color: "bg-purple-100 text-purple-700" },
    { key: "year_level", label: "Year Levels", color: "bg-blue-100 text-blue-700" },
    { key: "program", label: "Programs", color: "bg-green-100 text-green-700" },
  ];

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden">
          {/* Header */}
          <div className="flex items-start justify-between border-b border-gray-100 p-6">
            <h2 className="text-2xl font-bold text-gray-800 leading-tight">{event.title}</h2>
            <button
              className="text-gray-400 hover:text-gray-600 transition"
              onClick={onClose}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 space-y-6">
            {/* Date & Time */}
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-gray-700 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-500" />
                {new Date(event.start_date).toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-500" />
                {event.start_time} – {event.end_time}
              </div>
            </div>

            {/* Location */}
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <MapPin className="w-4 h-4 text-gray-500" />
              {event.location}
            </div>

            {/* Description */}
            {event.description && (
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-1">Description</h3>
                <p className="text-gray-600 leading-relaxed text-sm">{event.description}</p>
              </div>
            )}

            {/* Audiences */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Audience</h3>
              {audienceGroups.map(
                (group) =>
                  event.audiences?.includes(group.key) && (
                    <div key={group.key} className="mb-3">
                      <p className="text-xs text-gray-500 mb-1">{group.label}</p>
                      <div className="flex flex-wrap gap-2">
                        {event.audiences
                          .split(",")
                          .map((aud) => aud.trim())
                          .filter((aud) => aud.includes(group.key))
                          .map((aud, i) => (
                            <span
                              key={i}
                              className={`px-3 py-1 rounded-full text-sm ${group.color}`}
                            >
                              {aud.replace(` (${group.key})`, "")}
                            </span>
                          ))}
                      </div>
                    </div>
                  )
              )}
            </div>
          </div>

          {/* Footer Info */}
          <div className="bg-gray-50 px-6 py-4 border-t flex flex-wrap items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <Tag className="w-3 h-3" />
              {event.category} • {event.organization}
            </div>
            <div className="flex items-center gap-2 truncate max-w-[60%]">
              <User className="w-3 h-3" />
              <span className="truncate">{event.created_by}</span>
            </div>
          </div>
          {/* Actions */}
          <div className="px-6 py-4 border-t flex justify-end">
            {([1, 2].includes(parseInt(roleId)) ? (() => {
              // Build event start and end Date objects
              const now = new Date();
              const eventStart = new Date(`${event.start_date}T${event.start_time}`);
              const eventEnd = new Date(`${event.end_date}T${event.end_time}`);

              const validStart = !isNaN(eventStart.getTime());
              const validEnd = !isNaN(eventEnd.getTime());

              // 1 hour window before start to 1 hour after end
              const startWindow = validStart ? new Date(eventStart.getTime() - 60 * 60 * 1000) : null;
              const endWindow = validEnd ? new Date(eventEnd.getTime() + 60 * 60 * 1000) : null;

              const isBeforeWindow = validStart ? now < startWindow : false;
              const isInWindow = validStart && validEnd ? now >= startWindow && now <= endWindow : (validStart && now >= (startWindow || eventStart));
              const isAfterWindow = validEnd ? now > endWindow : false;

              if (isBeforeWindow) {
                // Before event window
                return (
                  <button
                    onClick={() => setShowExcuseModal(true)}
                    className="px-5 py-2.5 rounded-lg bg-gradient-to-br from-[#792121] via-[#8d2578] to-[#a730a1] text-white text-sm font-medium hover:bg-indigo-700 transition"
                  >
                    Can't Attend
                  </button>
                );
              } else if (isInWindow) {
                // During allowed window (1 hour before start -> 1 hour after end)
                return (
                  <button
                    onClick={() => setShowScanner(true)}
                    className="px-5 py-2.5 rounded-lg bg-gradient-to-br from-[#792121] via-[#8d2578] to-[#a730a1] text-white text-sm font-medium hover:bg-indigo-700 transition"
                  >
                    Start Attendance
                  </button>
                );
              } else if (isAfterWindow) {
                // After window
                return (
                  <button
                    onClick={() => setShowExcuseModal(true)}
                    className="px-5 py-2.5 rounded-lg bg-gradient-to-br from-[#792121] via-[#8d2578] to-[#a730a1] text-white text-sm font-medium hover:bg-indigo-700 transition"
                  >
                    Didn’t attend?
                  </button>
                );
              }

              // Fallback
              return (
                <button
                  onClick={() => setShowExcuseModal(true)}
                  className="px-5 py-2.5 rounded-lg bg-gradient-to-br from-[#792121] via-[#8d2578] to-[#a730a1] text-white text-sm font-medium hover:bg-indigo-700 transition"
                >
                  Can’t attend?
                </button>
              );
            })() : (
              <button
                onClick={() => setShowExcuseModal(true)}
                className="px-5 py-2.5 rounded-lg bg-gradient-to-br from-[#792121] via-[#8d2578] to-[#a730a1] text-white text-sm font-medium hover:bg-indigo-700 transition"
              >
                Can’t attend?
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Excuse Modal */}
      {showExcuseModal && (
        <ExcuseModal
          onClose={() => setShowExcuseModal(false)}
          eventId={event.id}
          organizationId={event.organization_id}
          setSnackbar={setSnackbar}
        />
      )}

      {/* Scanner */}
      {showScanner && (
        <ScannerModal
          onClose={() => setShowScanner(false)}
          eventId={event.id}
          organizationId={event.organization_id}
          setSnackbar={setSnackbar}
        />
        
      ) }
    </>
  );
};

export default EventModal;