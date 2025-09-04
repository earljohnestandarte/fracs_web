import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { fetchAttendanceByStudentId } from "../../api/attendanceApi";

function AttendanceModal({ userId, organizationId, isOpen, onClose }) {
  const [attendances, setAttendances] = useState({ events: [], legends: [] });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    if (!isOpen || !userId || !organizationId) return;

    setLoading(true);
    fetchAttendanceByStudentId(userId, organizationId)
      .then((data) => {
        setAttendances({
          events: data.events || [],
          legends: data.legends || [],
        });
      })
      .catch((err) => {
        console.error("Error fetching attendance:", err);
        setAttendances({ events: [], legends: [] });
      })
      .finally(() => setLoading(false));
  }, [isOpen, userId, organizationId]);

  if (!isOpen) return null;

  if (loading)
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
        <div className="bg-white p-6 rounded-lg shadow text-gray-700">
          Loading attendance...
        </div>
      </div>
    );

  const formatDateTime = (dateStr) =>
    dateStr
      ? new Date(dateStr).toLocaleString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "—";

  const filteredEvents =
    filter === "All"
      ? attendances.events
      : attendances.events.filter((e) => e.status_value === filter);

  const statusColors = {
    P: "bg-green-100 text-green-700 border border-green-300",
    A: "bg-red-100 text-red-700 border border-red-300",
    L: "bg-yellow-100 text-yellow-700 border border-yellow-300",
    E: "bg-blue-100 text-blue-700 border border-blue-300",
  };

  const activeButton = "shadow-md scale-105 border-2 border-indigo-600";
  const inactiveButton = "hover:opacity-80 hover:scale-105 transition";

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-6xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center px-4 sm:px-6 py-3 sm:py-4 border-b bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
          <h2 className="text-base sm:text-lg font-semibold tracking-wide">
            Attendance Records
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/20 transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 px-4 sm:px-6 py-3 border-b bg-gray-50 overflow-x-auto scrollbar-thin">
          {/* All button */}
          <button
            onClick={() => setFilter("All")}
            className={`px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium flex-shrink-0 transition ${
              filter === "All"
                ? `bg-indigo-600 text-white ${activeButton}`
                : `bg-gray-100 text-gray-700 ${inactiveButton}`
            }`}
          >
            All
          </button>

          {/* Legend-based buttons */}
          {attendances.legends.map((l) => (
            <button
              key={l.id}
              onClick={() => setFilter(l.value)}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium flex-shrink-0 transition ${
                filter === l.value
                  ? `${statusColors[l.value]} ${activeButton}`
                  : `${statusColors[l.value]} opacity-70 ${inactiveButton}`
              }`}
            >
              {l.name}
            </button>
          ))}
        </div>

        {/* Content area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm border-collapse rounded-lg overflow-hidden shadow-md">
              <thead>
                <tr className="bg-gray-100 text-gray-700">
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Title</th>
                  <th className="px-4 py-3 text-left">Location</th>
                  <th className="px-4 py-3 text-left">Time In</th>
                  <th className="px-4 py-3 text-left">Time Out</th>
                  <th className="px-4 py-3 text-left">Remarks</th>
                  <th className="px-4 py-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredEvents.length > 0 ? (
                  filteredEvents.map((event) => (
                    <tr
                      key={event.event_id}
                      className="hover:bg-gray-50 transition"
                    >
                      <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                        {formatDateTime(event.start_date)}
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900">
                        {event.title}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {event.location}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {formatDateTime(event.timein)}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {formatDateTime(event.timeout)}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {event.remarks || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            statusColors[event.status_value] ||
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {event.status_name}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-4 py-8 text-center text-gray-500 italic"
                    >
                      No records found for this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="block md:hidden space-y-4">
            {filteredEvents.length > 0 ? (
              filteredEvents.map((event) => (
                <div
                  key={event.event_id}
                  className="bg-white rounded-lg border shadow-sm p-4"
                >
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-sm font-semibold text-gray-900">
                      {event.title}
                    </h3>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        statusColors[event.status_value] ||
                        "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {event.status_name}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mb-1">
                    {formatDateTime(event.start_date)}
                  </p>
                  <p className="text-xs text-gray-600">📍 {event.location}</p>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-gray-600">
                    <p>
                      <span className="font-medium">Time In:</span>{" "}
                      {formatDateTime(event.timein)}
                    </p>
                    <p>
                      <span className="font-medium">Time Out:</span>{" "}
                      {formatDateTime(event.timeout)}
                    </p>
                  </div>
                  {event.remarks && (
                    <p className="mt-2 text-xs text-gray-600 italic">
                      {event.remarks}
                    </p>
                  )}
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500 italic py-8">
                No records found for this filter.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AttendanceModal;
