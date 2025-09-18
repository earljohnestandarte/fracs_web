import React, { useEffect, useState } from "react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

import { fetchAttendanceByStudentId, fetchAttendanceSummary } from "../../api/attendanceApi";

// ---------- Helpers ----------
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

const statusColors = {
  P: "bg-green-100 text-green-700 border border-green-300",
  A: "bg-red-100 text-red-700 border border-red-300",
  L: "bg-yellow-100 text-yellow-700 border border-yellow-300",
  E: "bg-blue-100 text-blue-700 border border-blue-300",
};

const activeButton = "shadow-md scale-105 border-2 border-indigo-600";
const inactiveButton = "hover:opacity-80 hover:scale-105 transition";

// ---------- Component ----------
function AttendancePage() {
  const [attendances, setAttendances] = useState({ events: [], legends: [] });
  const [summary, setSummary] = useState(null);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);

  // Load attendance data
  useEffect(() => {
    const loadData = async () => {
      const user = JSON.parse(localStorage.getItem("user"));
      const studentId = parseInt(user?.id);
      const organizationId = parseInt(user?.organization_id);

      if (!studentId || !organizationId) return;

      try {
        setLoading(true);
        const [eventsRes, summaryRes] = await Promise.all([
          fetchAttendanceByStudentId(studentId, organizationId),
          fetchAttendanceSummary(studentId, organizationId),
        ]);

        setAttendances({
          events: eventsRes.events || eventsRes || [],
          legends: eventsRes.legends || [],
        });
        setSummary(summaryRes?.data || summaryRes || null);
      } catch (err) {
        console.error("Error fetching attendance:", err);
        setAttendances({ events: [], legends: [] });
        setSummary(null);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="bg-white p-6 rounded-lg shadow text-gray-700">
          Loading attendance...
        </div>
      </div>
    );
  }

  const filteredEvents =
    filter === "All"
      ? attendances.events
      : attendances.events.filter((e) => e.status_value === filter);

  // ---------- Render ----------
  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-900">
        My Recent Attendances
      </h2>

      <div className="w-full max-w-6xl mx-auto space-y-6">
        {/* Summary + Controls */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Summary Card */}
          <div className="bg-white rounded-2xl p-4 shadow-md flex items-center gap-6">
            <div className="w-28 h-28">
              <CircularProgressbar
                value={Math.min(
                  Math.max(parseFloat(summary?.AttendanceRate || 0), 0),
                  100
                )}
                text={`${Math.min(
                  Math.max(parseFloat(summary?.AttendanceRate || 0), 0),
                  100
                )}%`}
                strokeWidth={10}
                styles={buildStyles({
                  textSize: "16px",
                  textColor: "#111827",
                  pathColor: `url(#studentAttendanceGradient)`,
                  trailColor: "#f3f4f6",
                })}
              />
              <svg style={{ height: 0 }}>
                <defs>
                  <linearGradient
                    id="studentAttendanceGradient"
                    gradientTransform="rotate(90)"
                  >
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#4f46e5" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Attendance Rate
              </h3>
              <p className="text-sm text-gray-500">
                Based on {summary?.TotalEvents ?? attendances.events.length}{" "}
                events
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                {[
                  { label: "Present", value: summary?.Present ?? 0, color: "bg-green-400" },
                  { label: "Late", value: summary?.Late ?? 0, color: "bg-yellow-400" },
                  { label: "Excused", value: summary?.Excused ?? 0, color: "bg-blue-400" },
                  { label: "Absent", value: summary?.Absent ?? 0, color: "bg-red-400" },
                ].map((stat) => (
                  <div key={stat.label} className="flex items-center gap-3">
                    <span className={`w-3 h-3 rounded-full ${stat.color}`} />
                    <div>
                      <div className="text-xs text-gray-500">{stat.label}</div>
                      <div className="text-sm font-semibold text-gray-900">
                        {stat.value}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Attendance Records */}
        <div className="bg-white w-full rounded-2xl shadow-md overflow-hidden">
          {/* Filter Buttons Row */}
          <div className="flex gap-2 px-4 sm:px-6 py-3 border-b bg-gray-50 overflow-x-auto scrollbar-thin">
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

          {/* Desktop Table */}
          <div className="hidden md:block p-4 sm:p-6 overflow-x-auto">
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
                    <tr key={event.event_id} className="hover:bg-gray-50 transition">
                      <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                        {formatDateTime(event.start_date)}
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900">{event.title}</td>
                      <td className="px-4 py-3 text-gray-600">{event.location}</td>
                      <td className="px-4 py-3 text-gray-600">{formatDateTime(event.timein)}</td>
                      <td className="px-4 py-3 text-gray-600">{formatDateTime(event.timeout)}</td>
                      <td className="px-4 py-3 text-gray-600">{event.remarks || "—"}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            statusColors[event.status_value] || "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {event.status_name}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="px-4 py-8 text-center text-gray-500 italic">
                      No records found for this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="block md:hidden p-4 space-y-4">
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

export default AttendancePage;
