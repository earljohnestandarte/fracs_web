import React, { useState, useEffect } from "react";
import { fetchAttendanceByStudentId } from "../../api/attendanceApi";
import Breadcrumb from "../../components/Breadcrumbs/Breadcrumb";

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
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );

  const today = new Date();

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Breadcrumb */}
      <Breadcrumb pageName={"Attendance Log"} />

      {/* Title */}
      <h1 className="text-3xl font-bold mb-6 text-gray-900 tracking-tight">
        Attendance Log
      </h1>

      {/* Legend */}
      <div className="mb-8 bg-white/60 backdrop-blur-md border border-gray-200 rounded-2xl p-6 shadow-md">
        <h2 className="text-lg font-semibold mb-4 text-gray-700">Legend</h2>
        <ul className="flex flex-wrap gap-4">
          {attendances.legends.map((l) => (
            <li
              key={l.id}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-gray-50 to-white shadow-sm border"
            >
              <span
                className={`w-4 h-4 rounded-full shadow ${
                  l.name === "Present"
                    ? "bg-green-500"
                    : l.name === "Absent"
                    ? "bg-red-500"
                    : l.name === "Late"
                    ? "bg-yellow-400"
                    : "bg-blue-500"
                }`}
              />
              <span className="text-gray-700 text-sm font-medium">{l.name}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Timeline */}
      <div className="relative border-l-2 border-gray-200 ml-2">
        {attendances.events.map((event) => {
          const eventEnd = new Date(event.end_date);
          let statusName = event.status_name;
          let statusValue = event.status_value;

          if (eventEnd < today && !event.attendance_id) {
            statusName = "Absent";
            statusValue = "A";
          }

          return (
            <div key={event.event_id} className="mb-10 ml-6 relative group">
              {/* Circle marker */}
              <span
                className={`absolute -left-4 flex items-center justify-center w-8 h-8 rounded-full ring-4 ring-white shadow-md transition
                  ${
                    statusName === "Present"
                      ? "bg-green-500"
                      : statusName === "Absent"
                      ? "bg-red-500"
                      : "bg-blue-500"
                  }
                `}
              />

              {/* Card */}
              <div className="p-5 bg-white rounded-2xl shadow-md border border-gray-100 transition hover:shadow-lg hover:-translate-y-0.5">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {event.title}
                  </h3>
                  <span
                    className={`px-3 py-1.5 rounded-full text-xs font-medium tracking-wide
                      ${
                        statusName === "Present"
                          ? "bg-green-100 text-green-700"
                          : statusName === "Absent"
                          ? "bg-red-100 text-red-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                  >
                    {statusName || "Pending"}
                  </span>
                </div>

                <p className="text-sm text-gray-500">
                  {event.start_date} → {event.end_date}
                </p>
                <p className="text-sm text-gray-600 mt-2 flex items-center gap-1">
                  <span className="text-lg">📍</span> {event.location}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default AttendancePage;
