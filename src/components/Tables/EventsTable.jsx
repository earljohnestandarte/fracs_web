import React, { useState, useEffect } from "react";
import { fetchEventsByOrganization, deleteEvent } from "../../api/eventsAPI";
import { MoreVertical, Edit, Trash2, Eye } from "lucide-react";
import Snackbar from "../Snackbars/Snackbar";
import EventModal from "../Modal/EventModal";
import { createPortal } from "react-dom";

const importanceStyles = {
  Major: "bg-indigo-100 text-indigo-700 border border-indigo-300",
  Minor: "bg-blue-100 text-blue-700 border border-blue-300",
  Required: "bg-red-100 text-red-700 border border-red-300",
};

const formatDateRange = (start, end) => {
  const options = { month: "short", day: "numeric", year: "numeric" };
  const startStr = new Date(start).toLocaleDateString(undefined, options);
  const endStr = new Date(end).toLocaleDateString(undefined, options);
  return startStr === endStr ? startStr : `${startStr} – ${endStr}`;
};

const formatTimeRange = (start, end) => {
  const opts = { hour: "numeric", minute: "2-digit" };
  return `${start ? new Date(`2000-01-01T${start}`).toLocaleTimeString(undefined, opts) : ""} – ${
    end ? new Date(`2000-01-01T${end}`).toLocaleTimeString(undefined, opts) : ""
  }`;
};

function EventsTable({ setSnackbar, onEdit, refreshKey }) {
  const [events, setEvents] = useState([]);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [snackbar, localSetSnackbar] = useState({ visible: false, message: "", type: "success" });

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    const orgId = user?.organization_id;
    if (orgId) {
      fetchEventsByOrganization(orgId)
        .then((data) => setEvents(data))
        .catch((err) => console.error("Error fetching events:", err));
    }
  }, [refreshKey]);

  useEffect(() => {
    const handleClickOutside = () => setOpenMenuId(null);
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const toggleMenu = (id, e) => {
    e.stopPropagation();
    if (openMenuId === id) {
      setOpenMenuId(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      setMenuPosition({
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX,
      });
      setOpenMenuId(id);
    }
  };

  const handleDeleteEvent = async (eventId) => {
    const user = JSON.parse(localStorage.getItem("user"));
    const orgId = user?.organization_id;

    if (!window.confirm("Are you sure you want to delete this event?")) return;

    try {
      await deleteEvent(eventId, orgId);
      localSetSnackbar({ visible: true, message: "Event deleted successfully", type: "success" });
      setEvents(events.filter((e) => e.id !== eventId)); 
    } catch (err) {
      localSetSnackbar({ visible: true, message: "Failed to delete event", type: "error" });
    }
  };

  return (
    <div>
      <div className="bg-white border border-gray-200 rounded-2xl shadow-md p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4">Events</h2>

        {/* Desktop / Tablet Table */}
        <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-200">
          <table className="min-w-full text-sm text-gray-700">
            <thead className="bg-gray-50 sticky top-0 z-10">
              <tr>
                <th className="px-6 py-3 text-left font-semibold">Event</th>
                <th className="px-6 py-3 text-left font-semibold">Date</th>
                <th className="px-6 py-3 text-left font-semibold">Time</th>
                <th className="px-6 py-3 text-left font-semibold">Location</th>
                <th className="px-6 py-3 text-center font-semibold">Importance</th>
                <th className="px-6 py-3 text-center font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {events.length > 0 ? (
                events.map((event) => (
                  <tr key={event.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{event.title}</div>
                      <div className="text-gray-500 text-xs truncate max-w-xs">{event.description}</div>
                    </td>
                    <td className="px-6 py-4">{formatDateRange(event.start_date, event.end_date)}</td>
                    <td className="px-6 py-4">{formatTimeRange(event.start_time, event.end_time)}</td>
                    <td className="px-6 py-4">{event.location}</td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          importanceStyles[event.importance] || ""
                        }`}
                      >
                        {event.importance}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={(e) => toggleMenu(event.id, e)}
                        className="p-2 rounded-full hover:bg-gray-200 transition"
                      >
                        <MoreVertical size={18} />
                      </button>

                      {openMenuId === event.id &&
                        createPortal(
                          <div
                            className="absolute z-50 mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-lg animate-fadeIn"
                            style={{
                              top: menuPosition.top,
                              left: menuPosition.left,
                              position: "absolute",
                            }}
                          >
                            <button
                              onClick={() => {
                                onEdit?.(event);
                                setOpenMenuId(null);
                              }}
                              className="flex items-center gap-2 px-4 py-2 w-full hover:bg-gray-50 text-sm"
                            >
                              <Edit size={16} /> Edit
                            </button>

                            <button
                              onClick={() => {
                                handleDeleteEvent(event.id);
                                setOpenMenuId(null);
                              }}
                              className="flex items-center gap-2 px-4 py-2 w-full hover:bg-gray-50 text-sm text-red-600"
                            >
                              <Trash2 size={16} /> Delete
                            </button>

                            <button
                              onClick={() => {
                                setSelectedEvent(event);
                                setOpenMenuId(null);
                              }}
                              className="flex items-center gap-2 px-4 py-2 w-full hover:bg-gray-50 text-sm"
                            >
                              <Eye size={16} /> View
                            </button>
                          </div>,
                          document.body
                        )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center space-y-3">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-12 h-12 text-gray-300"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 9v3.75m-9.303 3.376a9.038 9.038 0 01-.697-3.5A9 9 0 1112 21a9 9 0 01-8.303-4.874z"
                        />
                      </svg>
                      <p className="text-sm font-medium">No events found. Try creating one above.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards Layout */}
        <div className="md:hidden space-y-4">
          {events.length > 0 ? (
            events.map((event) => (
              <div
                key={event.id}
                className="border border-gray-200 rounded-xl p-4 shadow-sm bg-white"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-900">{event.title}</h3>
                    <p className="text-gray-500 text-xs">{event.description}</p>
                  </div>
                  <button
                    onClick={(e) => toggleMenu(event.id, e)}
                    className="p-2 rounded-full hover:bg-gray-100"
                  >
                    <MoreVertical size={18} />
                  </button>
                </div>
                <div className="mt-2 text-sm text-gray-700 space-y-1">
                  <p>
                    <span className="font-medium">Date:</span>{" "}
                    {formatDateRange(event.start_date, event.end_date)}
                  </p>
                  <p>
                    <span className="font-medium">Time:</span>{" "}
                    {formatTimeRange(event.start_time, event.end_time)}
                  </p>
                  <p>
                    <span className="font-medium">Location:</span> {event.location}
                  </p>
                  <p>
                    <span className="font-medium">Importance:</span>{" "}
                    <span
                      className={`px-2 py-0.5 text-xs rounded-full ${
                        importanceStyles[event.importance] || ""
                      }`}
                    >
                      {event.importance}
                    </span>
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-500 italic">No events available.</p>
          )}
        </div>
      </div>

      {/* Event Details Modal */}
      {selectedEvent && (
        <EventModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          setSnackbar={localSetSnackbar}
        />
      )}

      {/* Local Snackbar */}
      {snackbar.visible && (
        <Snackbar
          message={snackbar.message}
          type={snackbar.type}
          onClose={() => localSetSnackbar({ ...snackbar, visible: false })}
        />
      )}
    </div>
  );
}

export default EventsTable;
