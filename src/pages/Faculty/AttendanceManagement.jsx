import React, { useState, useEffect } from "react";
import {
  fetchAttendancesByOrganization,
  fetchAttendancesByEvent,
  fetchLegendsByOrganization,
} from "../../api/attendanceApi";
import { Search, Filter } from "lucide-react";

function AttendanceManagement() {
  const [organizationAttendances, setOrganizationAttendances] = useState([]);
  const [eventAttendances, setEventAttendances] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [legends, setLegends] = useState([]);
  const [activeLegend, setActiveLegend] = useState("All");

  const [eventSearch, setEventSearch] = useState("");
  const [recordSearch, setRecordSearch] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));

  // Fetch events + legends
  useEffect(() => {
    if (user?.organization_id) {
      fetchAttendancesByOrganization(user.organization_id)
        .then((res) => res?.data && setOrganizationAttendances(res.data))
        .catch((err) =>
          console.error("Error fetching attendances in organization:", err)
        );

      fetchLegendsByOrganization(user.organization_id)
        .then((res) => res?.data && setLegends(res.data))
        .catch((err) => console.error("Error fetching legends:", err));
    }
  }, [user?.organization_id]);

  // Handle view records
  const handleViewRecords = async (event) => {
    setSelectedEvent(event);
    setActiveLegend("All"); // reset filter
    try {
      const data = await fetchAttendancesByEvent(
        user.organization_id,
        event.event_id
      );
      if (data) setEventAttendances(data);
    } catch (err) {
      console.error("Error fetching event attendances:", err);
    }
  };

  // Filter events by search
  const filteredEvents = organizationAttendances.filter((ev) =>
    ev.event_title.toLowerCase().includes(eventSearch.toLowerCase())
  );

  // Filter records by legend + search
  const filteredRecords = eventAttendances.filter((record) => {
    const matchesLegend =
      activeLegend === "All" ||
      legends.find((l) => l.name === activeLegend)?.name === record.status_name;

    const matchesSearch =
      record.user_id.toString().includes(recordSearch.toLowerCase()) ||
      record.email.toLowerCase().includes(recordSearch.toLowerCase());

    return matchesLegend && matchesSearch;
  });

  // Legend color mapping
  const legendColors = {
    Present: "bg-green-100 text-green-700 border-green-300",
    Absent: "bg-red-100 text-red-700 border-red-300",
    Late: "bg-yellow-100 text-yellow-700 border-yellow-300",
    Excused: "bg-blue-100 text-blue-700 border-blue-300",
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h2 className="text-3xl font-bold text-gray-900 mb-8 tracking-tight">
        Attendance Management
      </h2>

      {/* Event Search */}
      <div className="mb-6 relative w-full md:w-1/2">
        <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search events..."
          value={eventSearch}
          onChange={(e) => setEventSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-300 bg-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
      </div>

      {/* Events Overview */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredEvents.map((event) => (
          <div
            key={event.event_id}
            className="bg-white shadow-md rounded-2xl p-6 border border-gray-100 hover:shadow-xl transition"
          >
            <h3 className="text-lg font-semibold text-gray-800 mb-3">
              {event.event_title}
            </h3>
            <div className="flex items-center justify-between mb-6 text-sm">
              <span className="px-3 py-1 rounded-full bg-green-50 text-green-600 font-medium">
                Present: {event.Present}
              </span>
              <span className="px-3 py-1 rounded-full bg-red-50 text-red-600 font-medium">
                Absent: {event.Absent}
              </span>
            </div>
            <button
              onClick={() => handleViewRecords(event)}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium hover:bg-blue-700 transition shadow-sm"
            >
              View Records
            </button>
          </div>
        ))}
      </div>

      {/* Event Records */}
      {selectedEvent && (
        <div className="mt-12 bg-white p-6 rounded-2xl shadow-md border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-semibold text-gray-900">
              Attendance Records —{" "}
              <span className="text-blue-600">{selectedEvent.event_title}</span>
            </h3>
          </div>

          {/* Legend Filters + Search */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <button
              onClick={() => setActiveLegend("All")}
              className={`px-4 py-2 rounded-full text-sm font-medium border shadow-sm transition ${
                activeLegend === "All"
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-gray-100 text-gray-600 border-gray-300 hover:bg-gray-200"
              }`}
            >
              All
            </button>
            {legends.map((legend) => (
              <button
                key={legend.id}
                onClick={() => setActiveLegend(legend.name)}
                className={`px-4 py-2 rounded-full text-sm font-medium border shadow-sm transition ${
                  activeLegend === legend.name
                    ? "bg-blue-600 text-white border-blue-600"
                    : legendColors[legend.name?.trim()] ||
                      "bg-gray-100 text-gray-700 border-gray-300"
                }`}
              >
                {legend.name}
              </button>
            ))}

            {/* Record Search */}
            <div className="ml-auto relative w-full md:w-72">
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by user or email..."
                value={recordSearch}
                onChange={(e) => setRecordSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-300 bg-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Records Table */}
          {filteredRecords.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
              <table className="min-w-full text-sm text-left">
                <thead className="bg-gray-100 text-gray-700 text-xs uppercase tracking-wide sticky top-0">
                  <tr>
                    <th className="px-4 py-3">User ID</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredRecords.map((record, idx) => {
                    const legend = legends.find(
                      (l) => l.name === record.status_name
                    );
                    return (
                      <tr
                        key={idx}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-4 py-3">{record.user_id}</td>
                        <td className="px-4 py-3">{record.email}</td>
                        <td className="px-4 py-3 font-medium">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                              legendColors[legend?.name?.trim()] ||
                              "bg-gray-100 text-gray-700 border-gray-300"
                            }`}
                          >
                            {legend?.name || record.status_name}
                          </span>
                        </td>
                        <td className="px-4 py-3">{legend?.value || record.status_value}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-6">
              No attendance records found.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default AttendanceManagement;
