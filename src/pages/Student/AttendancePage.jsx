import React, { useState, useEffect } from "react";
import { fetchAttendanceByStudentId } from "../../api/attendanceApi";
import Breadcrumb from "../../components/Breadcrumbs/Breadcrumb";

/* -------------------- Vertical Discrete Graph -------------------- */
function VerticalDiscreteGraph({ items = [], highlightLast = true }) {
  const colors = {
    Present: "bg-green-500",
    Absent: "bg-red-500",
    Late: "bg-yellow-400",
    Pending: "bg-gray-300",
  };

  return (
    <div className="relative h-full">
      {/* Center spine */}
      <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-[2px] bg-gray-200" />
      {/* Dots */}
      <div className="flex flex-col items-center justify-between h-full py-4">
        {items.map((it, idx) => (
          <div key={idx} className="flex flex-col items-center w-full">
            <div
              className={[
                "relative z-10 rounded-full ring-4 ring-white shadow",
                highlightLast && idx === items.length - 1
                  ? "w-3.5 h-3.5"
                  : "w-3 h-3",
                colors[it.status] || colors.Pending,
              ].join(" ")}
              title={`${it.label} • ${it.status}`}
            />
            {idx < items.length - 1 && (
              <div className="flex-1 w-[2px] bg-gray-200" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------- Main Component ------------------------- */
function AttendancePage() {
  const [attendances, setAttendances] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    const studentId = parseInt(user?.id);
    const organizationId = parseInt(user?.organization_id);

    if (studentId) {
      fetchAttendanceByStudentId(studentId, organizationId).then((data) => {
        setAttendances(data);
      });
    }
  }, []);

  if (!attendances)
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );

  const today = new Date();
  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const eventsSorted = [...attendances.events].sort(
    (a, b) => new Date(a.start_date) - new Date(b.start_date)
  );

  const toStatus = (event) => {
    const eventEnd = new Date(event.end_date);
    if (eventEnd < today && !event.attendance_id) return "Absent";
    return event.status_name || "Pending";
  };

  const graphItems = eventsSorted.map((e) => ({
    status: toStatus(e),
    label: formatDate(e.start_date),
  }));

  const statusClasses = {
    Present: "bg-green-100 text-green-700",
    Absent: "bg-red-100 text-red-700",
    Late: "bg-yellow-100 text-yellow-700",
    Pending: "bg-blue-100 text-blue-700",
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <Breadcrumb pageName="Attendance History" />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
          Attendance History
        </h1>
        <p className="text-gray-500 text-sm">
          Visual transaction-style attendance records with a discrete graph.
        </p>
      </header>

      {/* Legend */}
      <div className="mb-8 bg-white/60 backdrop-blur-md border border-gray-200 rounded-2xl p-6 shadow">
        <h2 className="text-lg font-semibold mb-4 text-gray-800">Legend</h2>
        <ul className="flex flex-wrap gap-3">
          {attendances.legends.map((l) => (
            <li
              key={l.id}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white shadow-sm border"
            >
              <span
                className={`w-3.5 h-3.5 rounded-full shadow ${
                  l.name === "Present"
                    ? "bg-green-500"
                    : l.name === "Absent"
                    ? "bg-red-500"
                    : l.name === "Late"
                    ? "bg-yellow-400"
                    : "bg-blue-500"
                }`}
              />
              <span className="text-gray-700 text-sm font-medium">
                {l.name}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* New Layout */}
      <div className="grid grid-cols-[84px_1fr] gap-6 items-stretch">
        {/* Graph */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow p-3">
          <div className="h-[560px] md:h-[640px]">
            <VerticalDiscreteGraph items={graphItems} />
          </div>
        </div>

        {/* Transaction feed */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          {eventsSorted.map((event, idx) => {
            const statusName = toStatus(event);
            return (
              <div
                key={event.event_id}
                className={`flex items-center justify-between px-6 py-4 ${
                  idx !== eventsSorted.length - 1
                    ? "border-b border-gray-100"
                    : ""
                } hover:bg-gray-50 transition`}
              >
                {/* Left: Date + Title */}
                <div className="flex flex-col">
                  <span className="text-sm text-gray-500">
                    {formatDate(event.start_date)}
                  </span>
                  <span className="font-medium text-gray-900">
                    {event.title}
                  </span>
                </div>

                {/* Middle: Location */}
                <div className="hidden md:block text-sm text-gray-500">
                  📍 {event.location}
                </div>

                {/* Status */}
                <span
                  className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                    statusClasses[statusName] || statusClasses.Pending
                  }`}
                >
                  {statusName}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default AttendancePage;