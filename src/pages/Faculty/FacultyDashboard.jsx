import React, { useState, useEffect } from "react";
import Breadcrumb from "../../components/Breadcrumbs/Breadcrumb";
import Calendar from "../../components/Calendar/Calendar";
import EventCard from "../../components/Cards/EventCard";
import EventModal from "../../components/Modal/EventModal";
import Snackbar from "../../components/Snackbars/Snackbar";
import LoadingOverlay from "../../components/Loaders/LoadingOverlay";
import { fetchOrganizationAttendanceSummary, fetchProgramAttendanceSummary, fetchYearLevelAttendanceSummary } from "../../api/attendanceApi";
import { fetchEventsByOrganization, API_BASE_URL } from "../../api/eventsAPI";
import { fetchExcusesByOrganization, updateExcuseRequest } from "../../api/excuseApi";
import { Plus, Clock, CalendarDays, ClipboardList, CircleCheckBig, X, BarChart3, PieChart, TrendingUp } from "lucide-react";
import { Bar, Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from "chart.js";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css"

export default function FacultyDashboard() {
  const [excuses, setExcuses] = useState([]);
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [snackbar, setSnackbar] = useState({ visible: false, message: "", type: "success" });
  const [organizationAttendanceSummary, setOrganizationAttendanceSummary] = useState(null);
  const [programAttendanceSummary, setProgramAttendanceSummary] = useState(null);
  const [yearLevelAttendanceSummary, setYearLevelAttendanceSummary] = useState(null);
  const [activeTab, setActiveTab] = useState("calendar"); // calendar, events, excuses
  const [loading, setLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem("user"));
  const organizationId = user?.organization_id;

  // Load all dashboard data in parallel and show loader until complete
  useEffect(() => {
    if (!organizationId) {
      setLoading(false);
      return;
    }
    let mounted = true;
    setLoading(true);

    Promise.all([
      fetchExcusesByOrganization(organizationId),
      fetchEventsByOrganization(organizationId),
      fetchOrganizationAttendanceSummary(organizationId),
      fetchProgramAttendanceSummary(organizationId),
      fetchYearLevelAttendanceSummary(organizationId),
    ])
      .then(([excusesRes, eventsRes, orgSummaryRes, programRes, yearLevelRes]) => {
        if (!mounted) return;
        setExcuses(excusesRes || []);
        setEvents(eventsRes || []);
        setOrganizationAttendanceSummary(orgSummaryRes || null);
        setProgramAttendanceSummary(programRes || null);
        setYearLevelAttendanceSummary(yearLevelRes || null);
      })
      .catch((err) => {
        console.error("Error loading dashboard data:", err);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [organizationId]);

  const handleStatusUpdate = async (excuseId, newStatus) => {
    try {
      await updateExcuseRequest(excuseId, newStatus, user?.id);
      setExcuses((prev) =>
        prev.map((excuse) => (excuse.id === excuseId ? { ...excuse, status: newStatus } : excuse))
      );
      setSnackbar({ visible: true, message: `Excuse ${newStatus}`, type: "success" });
    } catch (err) {
      console.error(err);
      setSnackbar({ visible: true, message: "Failed to update excuse", type: "error" });
    }
  };

  const today = new Date();
  const localDate = today.toLocaleDateString("en-CA");

  // Register Chart.js components (required for react-chartjs-2 v4+)
  ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

  // Helper to normalize various date formats to YYYY-MM-DD (ISO date)
  const toISODate = (input) => {
    if (!input) return null;
    try {
      // If input already looks like YYYY-MM-DD, keep it
      if (/^\d{4}-\d{2}-\d{2}$/.test(input)) return input;
      const d = new Date(input);
      if (isNaN(d)) return null;
      return d.toISOString().split('T')[0];
    } catch (err) {
      return null;
    }
  };

  // Determine events that include today (start_date <= today <= end_date)
  const eventsToday = events.filter((event) => {
    const start = toISODate(event.start_date || event.start);
    const end = toISODate(event.end_date || event.end || event.start_date);
    if (start && end) {
      return start <= localDate && localDate <= end;
    }
    // Fallback: if only one date present, match exact
    if (start) return start === localDate;
    if (end) return end === localDate;
    return false;
  });

  const recentEvents = events.filter((event) => {
    const end = toISODate(event.end_date || event.end || event.start_date);
    return end ? end < localDate : false;
  });

  const upcomingEvents = events.filter((event) => {
    const start = toISODate(event.start_date || event.start);
    return start ? start > localDate : false;
  });

  const pendingExcuses = excuses.filter((excuse) => excuse.status === "pending");

  const totalRate = organizationAttendanceSummary?.data?.AttendanceRate ?? 0;

  const programData = {
    labels: programAttendanceSummary?.data?.map((p) => p.program) || [],
    datasets: [
      {
        label: "Attendance Rate (%)",
        data: programAttendanceSummary?.data?.map((p) => p.AttendanceRate) || [],
        backgroundColor: "#4f46e5",
        borderRadius: 6,
      },
    ],
  };

  const yearLevelData = {
    labels: yearLevelAttendanceSummary?.data?.map((y) => `Year ${y.year_level}`) || [],
    datasets: [
      {
        data: yearLevelAttendanceSummary?.data?.map((y) => y.AttendanceRate) || [],
        backgroundColor: ["#4f46e5", "#22c55e", "#f59e0b", "#ef4444", "#3b82f6"],
        borderWidth: 1,
      },
    ],
  };

  // Render Event Sections
  const renderEventSection = (title, color, Icon, eventList) => (
    <div className="mt-8">
      <div className="flex items-center gap-3 mb-4">
        <Icon className={`w-5 h-5 ${color}`} />
        <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
      </div>
      {eventList.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {eventList.map((event) => (
            <EventCard key={event.id} event={event} onView={() => setSelectedEvent(event)} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-8 text-gray-400">
          <CalendarDays className="w-12 h-12 mb-2" />
          <p>No {title.toLowerCase()}.</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <LoadingOverlay visible={loading} title="Loading dashboard" subtitle="Fetching events, attendance and reports…" />
      <Breadcrumb pageName="Faculty Dashboard" />
      {organizationAttendanceSummary && programAttendanceSummary && yearLevelAttendanceSummary && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          
          {/* Total Attendance */}
          <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-500" />
                Organization Total Attendance
              </h3>
            </div>

            {/* Circular Progress */}
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="w-32 h-32">
                <CircularProgressbar
                  value={Math.min(Math.max(totalRate, 0), 100)}
                  text={`${Math.min(Math.max(totalRate, 0), 100)}%`}
                  strokeWidth={12}
                  styles={buildStyles({
                    textColor: "#111827",
                    pathColor: "url(#attendanceGradient)",
                    trailColor: "#f3f4f6",
                    textSize: "18px",
                  })}
                />
                {/* Gradient for path */}
                <svg style={{ height: 0 }}>
                  <defs>
                    <linearGradient id="attendanceGradient" gradientTransform="rotate(90)">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#4f46e5" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>

              {/* Footer date */}
              <p className="text-xs text-gray-500">
                as of {new Date().toLocaleDateString()}
              </p>
            </div>

            {/* Stats footer */}
            <div className="mt-6 grid grid-cols-2 gap-4 text-center">
              <div className="p-3 bg-indigo-50 rounded-xl">
                <p className="text-sm font-medium text-indigo-600">Total Events</p>
                <p className="text-lg font-semibold text-gray-800">
                  {organizationAttendanceSummary?.data?.TotalEvents || 0}
                </p>
              </div>
              <div className="p-3 bg-green-50 rounded-xl">
                <p className="text-sm font-medium text-green-600">Attendance Rate</p>
                <p className="text-lg font-semibold text-gray-800">
                  {Math.min(Math.max(totalRate, 0), 100)}%
                </p>
              </div>
            </div>
          </div>

          {/* Program Attendance - Bar Chart */}
          <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 flex-1 p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-green-500" />
                By Program Attendance
              </h3>
            </div>

            {/* Bar Chart */}
            <div className="h-56">
              <Bar
                data={{
                  labels: programAttendanceSummary?.data?.map((p) => p.program) || [],
                  datasets: [
                    {
                      label: "Attendance Rate (%)",
                      data: programAttendanceSummary?.data?.map((p) =>
                        parseFloat(p.AttendanceRate) || 0
                      ),
                      backgroundColor: ["#34d399", "#60a5fa", "#fbbf24", "#f87171"], // distinct program colors
                      borderRadius: 8,
                      barThickness: 30,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      callbacks: {
                        label: (context) => `${context.raw}% attendance`,
                      },
                    },
                  },
                  animation: { duration: 800, easing: "easeOutQuart" },
                  scales: {
                    y: {
                      beginAtZero: true,
                      max: 100,
                      ticks: { stepSize: 20, callback: (val) => `${val}%` },
                      grid: { drawBorder: false, color: "#e5e7eb" },
                    },
                    x: {
                      grid: { display: false },
                      ticks: { font: { weight: "600" }, color: "#374151" },
                    },
                  },
                }}
              />
            </div>

            {/* Footer */}
            <p className="mt-4 text-xs text-gray-500 text-center">
              as of {new Date().toLocaleDateString()}
            </p>
          </div>


          {/* Year Level Attendance - Pie Chart */}
          <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <PieChart className="w-5 h-5 text-pink-500" />
                By Year Level Attendance
              </h3>
            </div>

            {/* Pie Chart */}
            <div className="h-56 flex items-center justify-center">
              <Pie
                data={{
                  labels: yearLevelAttendanceSummary?.data?.map((y) => `Year ${y.year_level}`) || [],
                  datasets: [
                    {
                      label: "Attendance Rate (%)",
                      data: yearLevelAttendanceSummary?.data?.map((y) =>
                        parseFloat(y.AttendanceRate) || 0
                      ),
                      backgroundColor: [
                        "#f87171", // red
                        "#60a5fa", // blue
                        "#34d399", // green
                        "#fbbf24", // yellow
                      ],
                      borderWidth: 2,
                      borderColor: "#fff",
                      hoverOffset: 8,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: "bottom",
                      labels: {
                        usePointStyle: true,
                        pointStyle: "circle",
                        padding: 20,
                        color: "#374151",
                        font: { size: 12, weight: "600" },
                      },
                    },
                    tooltip: {
                      callbacks: {
                        label: (context) => `${context.label}: ${context.raw}%`,
                      },
                    },
                  },
                  animation: { duration: 900, easing: "easeOutQuart" },
                }}
              />
            </div>

            {/* Footer */}
            <p className="mt-4 text-xs text-gray-500 text-center">
              as of {new Date().toLocaleDateString()}
            </p>
          </div>

        </div>
      )}


      {/* Tabs */}
      <div className="flex flex-wrap md:flex-nowrap overflow-x-auto border-b border-gray-200 mb-6">
        {[
          { key: "calendar", label: "Calendar", icon: CalendarDays },
          { key: "events", label: "Events", icon: Clock },
          { key: "excuses", label: "Pending Excuses", icon: ClipboardList },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-2 px-3 sm:px-5 py-2 rounded-t-lg font-medium transition-all duration-300 flex-shrink-0
              ${activeTab === key
                ? "bg-gradient-to-r from-[#792121] via-[#8d2578] to-[#a730a1] text-white shadow-md"
                : "text-gray-600 hover:text-[#792121]"}`}
          >
            <Icon className="w-4 h-4" />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </div>


      {/* Tab Content */}
      <div className="animate-fadeIn">
        {activeTab === "calendar" && <Calendar />}

        {activeTab === "events" && (
          <>
            {renderEventSection("Events Today", "text-blue-500", Clock, eventsToday)}
            {renderEventSection("Upcoming Events", "text-green-500", CalendarDays, upcomingEvents)}
            {renderEventSection("Past Events", "text-gray-400", Clock, recentEvents)}
          </>
        )}

        {activeTab === "excuses" && (
          <div className="mt-4">
            {pendingExcuses.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                <ClipboardList className="w-12 h-12 mb-3 text-gray-300" />
                <p className="text-sm font-medium">No pending excuses</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Table for md+ */}
                <table className="hidden md:table min-w-full divide-y divide-gray-200 bg-white">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Email</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Event</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Reason</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">File</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Date</th>
                      <th className="px-6 py-4 text-center text-sm font-semibold text-gray-600">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                    {pendingExcuses.map((excuse) => (
                      <tr key={excuse.id} className="hover:bg-gray-50 transition-colors duration-200">
                        <td className="px-6 py-4">{excuse.email}</td>
                        <td className="px-6 py-4 font-medium text-gray-900">{excuse.event_title}</td>
                        <td className="px-6 py-4">{excuse.reason}</td>
                        <td className="px-6 py-4">
                          {excuse.file_path ? (
                            <a
                              href={`${API_BASE_URL}/excuses/${excuse.id}/file/view`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-800 font-medium underline-offset-2 hover:underline"
                            >
                              View File
                            </a>
                          ) : (
                            <span className="text-gray-400">No file</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-gray-500">
                          {new Date(excuse.created_at).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-center space-x-2">
                          <button
                            className="px-3 py-1 text-sm font-medium text-white bg-green-500 hover:bg-green-600 rounded-lg shadow-sm transition-colors"
                            onClick={() => handleStatusUpdate(excuse.id, "approved")}
                          >
                            <CircleCheckBig />
                          </button>
                          <button
                            className="px-3 py-1 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg shadow-sm transition-colors"
                            onClick={() => handleStatusUpdate(excuse.id, "rejected")}
                          >
                            <X />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Cards for mobile */}
                <div className="md:hidden space-y-4">
                  {pendingExcuses.map((excuse) => (
                    <div key={excuse.id} className="bg-white rounded-xl shadow-md p-4 flex flex-col space-y-2">
                      <div className="flex justify-between items-center">
                        <p className="text-gray-500 text-sm">{new Date(excuse.created_at).toLocaleString()}</p>
                      </div>
                      <p className="font-semibold text-gray-900 truncate">{excuse.event_title}</p>
                      <p className="text-gray-700">{excuse.reason}</p>
                      <p className="text-gray-600 break-words">{excuse.email}</p>
                      {excuse.file_path ? (
                        <a
                          href={`${API_BASE_URL}/excuses/${excuse.id}/file/view`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 font-medium underline-offset-2 hover:underline text-sm"
                        >
                          View File
                        </a>
                      ) : (
                        <span className="text-gray-400 text-sm">No file</span>
                      )}
                      <div className="flex space-x-2 mt-2">
                        <button
                          className="flex-1 px-3 py-1 text-sm font-medium text-white bg-green-500 hover:bg-green-600 rounded-lg shadow-sm transition-colors"
                          onClick={() => handleStatusUpdate(excuse.id, "approved")}
                        >
                          Approve
                        </button>
                        <button
                          className="flex-1 px-3  py-1 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg shadow-sm transition-colors"
                          onClick={() => handleStatusUpdate(excuse.id, "rejected")}
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Floating Add Button (optional for admins) */}
      {parseInt(user?.role_id) === 1 && (
        <button
          className="fixed bottom-8 right-8 bg-gradient-to-r from-blue-500 to-indigo-500 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
          onClick={() => setSelectedEvent({})}
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      {/* Event Modal */}
      {selectedEvent && (
        <EventModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          setSnackbar={setSnackbar}
          roleId={parseInt(user?.role_id)}
        />
      )}

      {/* Snackbar */}
      {snackbar.visible && (
        <Snackbar
          message={snackbar.message}
          type={snackbar.type}
          onClose={() => setSnackbar({ ...snackbar, visible: false })}
        />
      )}
    </div>
  );
}
