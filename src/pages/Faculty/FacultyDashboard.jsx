import React, { useState, useEffect } from "react";
import Breadcrumb from "../../components/Breadcrumbs/Breadcrumb";
import Calendar from "../../components/Calendar/Calendar";
import EventCard from "../../components/Cards/EventCard";
import EventModal from "../../components/Modal/EventModal";
import Snackbar from "../../components/Snackbars/Snackbar";
import { fetchEventsByOrganization, API_BASE_URL } from "../../api/eventsAPI";
import { fetchExcusesByOrganization, updateExcuseRequest } from "../../api/excuseApi";
import { Plus, Clock, CalendarDays, ClipboardList, CircleCheckBig, X } from "lucide-react";

export default function FacultyDashboard() {
  const [excuses, setExcuses] = useState([]);
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [snackbar, setSnackbar] = useState({ visible: false, message: "", type: "success" });
  const [activeTab, setActiveTab] = useState("calendar"); // calendar, events, excuses

  const user = JSON.parse(localStorage.getItem("user"));
  const organizationId = user?.organization_id;

  // Fetch Excuses
  useEffect(() => {
    if (organizationId) {
      fetchExcusesByOrganization(organizationId)
        .then((data) => setExcuses(data))
        .catch((err) => console.error(err));
    }
  }, [organizationId]);

  // Fetch Events
  useEffect(() => {
    if (organizationId) {
      fetchEventsByOrganization(organizationId)
        .then((data) => setEvents(data))
        .catch((err) => console.error(err));
    }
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

  const eventsToday = events.filter((event) => event.end_date === localDate);
  const recentEvents = events.filter((event) => event.end_date < localDate);
  const upcomingEvents = events.filter((event) => event.end_date > localDate);

  const pendingExcuses = excuses.filter((excuse) => excuse.status === "pending");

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
      <Breadcrumb pageName="Faculty Dashboard" />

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
