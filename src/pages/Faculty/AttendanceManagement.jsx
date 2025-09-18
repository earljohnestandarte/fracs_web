import React, { useState, useEffect } from "react";
import {
  fetchAttendancesByOrganization,
  fetchAttendancesByEvent,
  fetchLegendsByOrganization,
} from "../../api/attendanceApi";
import { Search, ChevronDown, ChevronUp } from "lucide-react";

function AttendanceManagement() {
  const [organizationAttendances, setOrganizationAttendances] = useState([]);
  const [eventAttendances, setEventAttendances] = useState({}); // map: event_id -> records[]
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [expandedEventId, setExpandedEventId] = useState(null);
  const [loadingEventId, setLoadingEventId] = useState(null);
  const [legends, setLegends] = useState([]);
  const [activeLegend, setActiveLegend] = useState("All");

  const [eventSearch, setEventSearch] = useState("");
  const [recordSearch, setRecordSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("all"); // all | week | month | year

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

  // Toggle expand/collapse and load records for an event (cached)
  const toggleExpand = async (event) => {
    const id = event.event_id;
    if (expandedEventId === id) {
      setExpandedEventId(null);
      return;
    }

    // open new event
    setActiveLegend("All");
    setRecordSearch("");
    setExpandedEventId(id);

    // If we already have data cached, skip fetching
    if (eventAttendances[id]) return;

    try {
      setLoadingEventId(id);
      const data = await fetchAttendancesByEvent(user.organization_id, id);
      if (data) {
        setEventAttendances((prev) => ({ ...prev, [id]: data }));
      } else {
        setEventAttendances((prev) => ({ ...prev, [id]: [] }));
      }
    } catch (err) {
      console.error("Error fetching event attendances:", err);
      setEventAttendances((prev) => ({ ...prev, [id]: [] }));
    } finally {
      setLoadingEventId(null);
    }
  };

  // Filter events by search
  const filteredEvents = organizationAttendances.filter((ev) => {
    const matchesSearch = ev.event_title.toLowerCase().includes(eventSearch.toLowerCase());

    if (!matchesSearch) return false;

    if (dateFilter === "all") return true;

    const start = new Date(ev.start_date);
    if (isNaN(start)) return true;

    const now = new Date();
    const startOfWeek = (() => {
      const d = new Date(now);
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Monday as start
      return new Date(d.setDate(diff));
    })();

    if (dateFilter === "week") {
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      return start >= startOfWeek && start <= endOfWeek;
    }

    if (dateFilter === "month") {
      return start.getMonth() === now.getMonth() && start.getFullYear() === now.getFullYear();
    }

    if (dateFilter === "year") {
      return start.getFullYear() === now.getFullYear();
    }

    return true;
  });

  // per-event records are filtered inline when an event is expanded

  // Legend color mapping
  const legendColors = {
    Present: "bg-green-100 text-green-700 border-green-300",
    Absent: "bg-red-100 text-red-700 border-red-300",
    Late: "bg-yellow-100 text-yellow-700 border-yellow-300",
    Excused: "bg-blue-100 text-blue-700 border-blue-300",
  };

  return (
    <div className="p-6 min-h-screen bg-gray-50">
      <h2 className="text-3xl font-bold text-gray-900 mb-6 tracking-tight">
        Attendance Management
      </h2>

      {/* Event Search + Date Filter */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:gap-4">
        <div className="relative flex-1 sm:max-w-lg">
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search events..."
            value={eventSearch}
            onChange={(e) => setEventSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-300 bg-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
          />
        </div>

        {/* Date filter segmented control */}
        <div className="mt-3 sm:mt-0 flex items-center gap-2">
          {[
            { key: "all", label: "All" },
            { key: "week", label: "This Week" },
            { key: "month", label: "This Month" },
            { key: "year", label: "This Year" },
          ].map((opt) => (
            <button
              key={opt.key}
              onClick={() => setDateFilter(opt.key)}
              className={`px-3 py-1 rounded-full text-xs md:text-sm font-medium transition border ${
                dateFilter === opt.key
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Events List */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm divide-y divide-gray-100">
        {filteredEvents.map((event) => (
          <div key={event.event_id} className="flex flex-col">
            <div className="flex flex-col md:flex-row md:items-center justify-between p-4 hover:bg-gray-50 transition cursor-pointer">
              {/* Event Info */}
              <div className="flex-1 flex flex-col md:flex-row md:items-center md:gap-4">
                <div className="flex-1 flex flex-col gap-1">
                  {/* Event Title */}
                  <h3 className="text-gray-800 font-semibold text-sm md:text-base truncate">
                    {event.event_title}
                  </h3>

                  {/* Date, Time & Location */}
                  <p className="text-gray-500 text-xs md:text-sm">
                    {new Date(event.start_date).toLocaleDateString()}{" "}
                    {event.start_time.slice(0, 5)} - {event.end_time.slice(0, 5)} |{" "}
                    {event.location}
                  </p>
                </div>

                {/* Legend Summary */}
                <div className="flex gap-2 mt-2 md:mt-0 flex-wrap">
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-50 text-green-600">
                    Present: {event.Present}
                  </span>
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-50 text-yellow-600">
                    Late: {event.Late}
                  </span>
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-50 text-blue-600">
                    Excused: {event.Excused}
                  </span>
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-50 text-red-600">
                    Absent: {event.Absent}
                  </span>
                </div>
              </div>

              {/* Expand / Collapse */}
              <button
                onClick={() => toggleExpand(event)}
                className="mt-2 md:mt-0 ml-0 md:ml-4 px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs md:text-sm font-medium transition shadow-sm flex items-center gap-2"
                aria-expanded={expandedEventId === event.event_id}
              >
                {loadingEventId === event.event_id ? (
                  <div className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin border-gray-500" />
                ) : expandedEventId === event.event_id ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Expanded records for this event */}
            {expandedEventId === event.event_id && (
              <div className="mt-4 bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100 w-full">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 md:mb-6 gap-2">
                  <h3 className="text-lg md:text-xl font-semibold text-gray-900">
                    Attendance Records — <span className="text-blue-600">{event.event_title}</span>
                  </h3>

                  {/* Legend Filters + Search */}
                  <div className="flex flex-wrap items-center gap-2 md:gap-3 w-full md:w-auto">
                    <button
                      onClick={() => setActiveLegend("All")}
                      className={`px-3 py-1 rounded-full text-xs md:text-sm font-medium border shadow-sm transition ${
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
                        className={`px-3 py-1 rounded-full text-xs md:text-sm font-medium border shadow-sm transition ${
                          activeLegend === legend.name
                            ? "bg-blue-600 text-white border-blue-600"
                            : legendColors[legend.name?.trim()] ||
                              "bg-gray-100 text-gray-700 border-gray-300"
                        }`}
                      >
                        {legend.name}
                      </button>
                    ))}

                    <div className="ml-auto relative w-full md:w-48 mt-2 md:mt-0">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search by user/email..."
                        value={recordSearch}
                        onChange={(e) => setRecordSearch(e.target.value)}
                        className="w-full pl-10 pr-3 py-2 rounded-xl border border-gray-300 bg-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none text-xs md:text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Records Table / Cards */}
                {((eventAttendances[event.event_id] || []).filter((record) => {
                  const matchesLegend =
                    activeLegend === "All" ||
                    legends.find((l) => l.name === activeLegend)?.name === record.status_name;

                  const matchesSearch =
                    record.user_id.toString().includes(recordSearch.toLowerCase()) ||
                    record.email.toLowerCase().includes(recordSearch.toLowerCase());

                  return matchesLegend && matchesSearch;
                })).length > 0 ? (
                  <>
                    <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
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
                          {((eventAttendances[event.event_id] || []).filter((record) => {
                            const matchesLegend =
                              activeLegend === "All" ||
                              legends.find((l) => l.name === activeLegend)?.name === record.status_name;

                            const matchesSearch =
                              record.user_id.toString().includes(recordSearch.toLowerCase()) ||
                              record.email.toLowerCase().includes(recordSearch.toLowerCase());

                            return matchesLegend && matchesSearch;
                          })).map((record, idx) => {
                            const legend = legends.find((l) => l.name === record.status_name);
                            return (
                              <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                <td className="px-4 py-3">{record.user_id}</td>
                                <td className="px-4 py-3">{record.email}</td>
                                <td className="px-4 py-3 font-medium">
                                  <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${legendColors[legend?.name?.trim()] || "bg-gray-100 text-gray-700 border-gray-300"}`}>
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

                    <div className="md:hidden space-y-3">
                      {((eventAttendances[event.event_id] || []).filter((record) => {
                        const matchesLegend =
                          activeLegend === "All" ||
                          legends.find((l) => l.name === activeLegend)?.name === record.status_name;

                        const matchesSearch =
                          record.user_id.toString().includes(recordSearch.toLowerCase()) ||
                          record.email.toLowerCase().includes(recordSearch.toLowerCase());

                        return matchesLegend && matchesSearch;
                      })).map((record, idx) => {
                        const legend = legends.find((l) => l.name === record.status_name);
                        return (
                          <div key={idx} className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 flex flex-col space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-gray-500 text-xs">User ID: {record.user_id}</span>
                              <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${legendColors[legend?.name?.trim()] || "bg-gray-100 text-gray-700 border-gray-300"}`}>
                                {legend?.name || record.status_name}
                              </span>
                            </div>
                            <p className="text-gray-700 truncate">{record.email}</p>
                            <p className="text-gray-600 text-sm">Value: {legend?.value || record.status_value}</p>
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <p className="text-gray-500 text-center py-6">No attendance records found.</p>
                )}
              </div>
            )}
          </div>
        ))}

        {filteredEvents.length === 0 && (
          <div className="p-6 text-center text-gray-500">
            No events found.
          </div>
        )}
      </div>
    </div>
  );
}

export default AttendanceManagement;
