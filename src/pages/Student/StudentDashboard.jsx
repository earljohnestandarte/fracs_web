import React, { useEffect, useState } from "react";
import Calendar from "../../components/Calendar/Calendar";
import EventCard from "../../components/Cards/EventCard";
import EventModal from "../../components/Modal/EventModal";
import { fetchEventsByOrganization } from "../../api/eventsAPI";
import Snackbar from "../../components/Snackbars/Snackbar";
import Breadcrumb from "../../components/Breadcrumbs/Breadcrumb";
import { Plus, Clock, CalendarDays, History } from "lucide-react"; // ✅ Lucide icons

export default function StudentDashboard() {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [snackbar, setSnackbar] = useState({ visible: false, message: "", type: "success" });
  const [activeTab, setActiveTab] = useState("calendar");

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    const organizationId = user?.organization_id;
    if (organizationId) {
      fetchEventsByOrganization(organizationId)
        .then((data) => setEvents(data))
        .catch((error) => console.error("Error fetching events:", error));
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

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-gray-200 mb-6">
        {["calendar", "events"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`relative px-5 py-2 rounded-t-lg font-medium transition-all duration-300
              ${activeTab === tab 
                ? "bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-md" 
                : "text-gray-600 hover:text-blue-500"}`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="animate-fadeIn">
        {activeTab === "calendar" && <Calendar />}
        {activeTab === "events" && (
          <>
            {renderEventSection("Events Today", "text-blue-500", Clock, eventsToday)}
            {renderEventSection("Upcoming Events", "text-green-500", CalendarDays, upcomingEvents)}
            {renderEventSection("Past Events", "text-gray-400", History, recentEvents)}
          </>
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