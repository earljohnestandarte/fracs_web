import React, { useEffect, useState } from "react";
import Calendar from "../../components/Calendar/Calendar";
import EventCard from "../../components/Cards/EventCard";
import EventModal from "../../components/Modal/EventModal";
import { fetchEventsByOrganization } from "../../api/eventsAPI";
import Snackbar from "../../components/Snackbars/Snackbar";
import Breadcrumb from "../../components/Breadcrumbs/Breadcrumb";

function StudentDashboard() {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [snackbar, setSnackbar] = useState({ visible: false, message: "", type: "success" });
  const [activeTab, setActiveTab] = useState("calendar"); // "calendar" or "events"

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    const organizationId = user?.organization_id;

    if (organizationId) {
      fetchEventsByOrganization(organizationId)
        .then((data) => setEvents(data))
        .catch((error) => console.error("Error fetching events:", error));
    }
  }, []);

  // ---- Event Categorization ----
  const today = new Date();
  const localDate = today.toLocaleDateString("en-CA"); // yyyy-mm-dd format

  const eventsToday = events.filter((event) => event.end_date === localDate);
  const recentEvents = events.filter((event) => event.end_date < localDate);
  const upcomingEvents = events.filter((event) => event.end_date > localDate);

  const renderEventSection = (title, eventList) => (
    <div className="mt-8">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">{title}</h2>
      {eventList.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {eventList.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onView={(event) => setSelectedEvent(event)}
            />
          ))}
        </div>
      ) : (
        <p className="text-gray-500">No {title.toLowerCase()}.</p>
      )}
    </div>
  );

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <Breadcrumb pageName="Student Dashboard" />

      {/* Tabs */}
      <div className="flex space-x-4 border-b border-gray-200 mb-6">
        <button
          className={`px-4 py-2 font-medium ${activeTab === "calendar" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-600"}`}
          onClick={() => setActiveTab("calendar")}
        >
          Calendar
        </button>
        <button
          className={`px-4 py-2 font-medium ${activeTab === "events" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-600"}`}
          onClick={() => setActiveTab("events")}
        >
          Events
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "calendar" && <Calendar />}

      {activeTab === "events" && (
        <>
          {renderEventSection("Events Today", eventsToday)}
          {renderEventSection("Recent Events", recentEvents)}
          {renderEventSection("Upcoming Events", upcomingEvents)}
        </>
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

export default StudentDashboard;
