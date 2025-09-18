import React, { useEffect, useState } from "react";
import Calendar from "../../components/Calendar/Calendar";
import EventCard from "../../components/Cards/EventCard";
import EventModal from "../../components/Modal/EventModal";
import { fetchEventsByOrganization } from "../../api/eventsAPI";
import { fetchAttendanceSummary, fetchRecentAttendance } from "../../api/attendanceApi";
import Snackbar from "../../components/Snackbars/Snackbar";
import Breadcrumb from "../../components/Breadcrumbs/Breadcrumb";
import { Plus, Clock, CalendarDays, History, CalendarX, AlertCircle } from "lucide-react"; // ✅ Lucide icons

export default function StudentDashboard() {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [snackbar, setSnackbar] = useState({ visible: false, message: "", type: "success" });
  const [activeTab, setActiveTab] = useState("events");
  const [summary, setSummary] = useState(null);
  const [recentAttendance, setRecentAttendance] = useState([]);

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    const organizationId = user?.organization_id;
    const userId = user?.id;
    if (organizationId && userId) {
      fetchEventsByOrganization(organizationId)
        .then((data) => setEvents(data))
        .catch((error) => console.error("Error fetching events:", error));

      fetchAttendanceSummary(userId, organizationId)
        .then((res) => setSummary(res.data));

      fetchRecentAttendance(userId, organizationId)
        .then((res) => setRecentAttendance(res.data));

    }
  }, []);


  const today = new Date();
  const localDate = today.toLocaleDateString("en-CA");

  const eventsToday = events.filter((event) => event.end_date === localDate);
  const recentEvents = events.filter((event) => event.end_date < localDate);
  const upcomingEvents = events.filter((event) => event.end_date > localDate);

  const renderEventSection = (title, color, Icon, eventList) => (
    <div className="mt-10">
      <div className="flex items-center gap-3 mb-6">
        <Icon className={`w-5 h-5 ${color}`} />
        <h2 className="text-xl font-bold text-gray-800">{title}</h2>
      </div>
      {eventList.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {eventList.map((event) => (
            <div
              key={event.id}
            >
              <EventCard event={event} onView={() => setSelectedEvent(event)} />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 text-gray-400">
          <CalendarDays className="w-12 h-12 mb-3" />
          <p>No {title.toLowerCase()} yet.</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="relative p-4 md:p-6 max-w-7xl mx-auto">
      <Breadcrumb pageName="Student Dashboard" />

      {/* Attendance Summary */}
      {summary && (
        <div className="mb-6 p-5 rounded-2xl bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 shadow-md border border-white/40 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-4">
            <CalendarX className="w-6 h-6 text-indigo-500" />
            <h2 className="text-xl font-bold text-gray-800 tracking-tight">
              Attendance Summary
            </h2>
          </div>

          {/* Recent absence */}
          {recentAttendance.length > 0 &&
            recentAttendance[0].status_name === "Absent" && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-300 mb-3">
                <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
                <p className="text-red-700 text-sm leading-relaxed">
                  You were absent in{" "}
                  <span className="font-semibold">
                    {recentAttendance[0].event_title}
                  </span>{" "}
                  –{" "}
                  {new Date(recentAttendance[0].end_date).toLocaleDateString(
                    "en-US",
                    { month: "short", day: "numeric" }
                  )}
                  .
                </p>
              </div>
            )}

          {/* Total absences */}
          <p className="text-gray-700 text-sm">
            You have a total of{" "}
            <span className="font-bold text-red-600">{summary.Absent}</span>{" "}
            absences this semester.
          </p>
        </div>
      )}


      {/* Tabs */}
      <div className="flex space-x-2 border-b border-gray-200 mb-6">
        {["events", "calendar"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`relative px-5 py-2 rounded-t-lg font-medium transition-all duration-300
              ${activeTab === tab 
                ? "bg-gradient-to-r from-[#792121] via-[#8d2578] to-[#a730a1] text-white shadow-md" 
                : "text-gray-600 hover:text-blue-500"}`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="animate-fadeIn">
        {activeTab === "calendar" && <Calendar roleId={user?.role_id} />}
        {activeTab === "events" && (
          <>
            {renderEventSection("Events Today", "text-blue-500", Clock, eventsToday)}
            {renderEventSection("Upcoming Events", "text-green-500", CalendarDays, upcomingEvents)}
            {renderEventSection("Past Events", "text-gray-400", History, recentEvents)}
          </>
        )}
      </div>

      {/* Modal */}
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