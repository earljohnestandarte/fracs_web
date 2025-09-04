import React, { useState, useEffect } from "react";
import Breadcrumb from "../../components/Breadcrumbs/Breadcrumb";
import { fetchExcusesByOrganization, updateExcuseRequest } from "../../api/excuseApi";
import { fetchEventsByOrganization } from "../../api/eventsAPI";
import EventModal from "../../components/Modal/EventModal";
import EventCard from "../../components/Cards/EventCard";
import Snackbar from "../../components/Snackbars/Snackbar";
import Calendar from "../../components/Calendar/Calendar";

function FacultyDashboard() {
  const [excuses, setExcuses] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [events, setEvents] = useState([]);
  const [snackbar, setSnackbar] = useState({ visible: false, message: "", type: "success" });
  const [activeTab, setActiveTab] = useState("events"); // "excuses" or "events"

  const user = JSON.parse(localStorage.getItem("user"));
  const organizationId = user?.organization_id;

  useEffect(() => {
    if (organizationId) {
      fetchExcusesByOrganization(organizationId)
        .then((data) => setExcuses(data))
        .catch((error) => console.error("Error fetching excuses:", error));
    }
  }, [organizationId]);

  useEffect(() => {
    if (organizationId) {
      fetchEventsByOrganization(organizationId)
        .then((data) => setEvents(data))
        .catch((error) => console.error("Error fetching events:", error));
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
      setSnackbar({ visible: true, message: `Failed to update excuse`, type: "error" });
    }
  };

  const pendingExcuses = excuses.filter((excuse) => excuse.status === "pending");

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
            <EventCard key={event.id} event={event} onView={(e) => setSelectedEvent(e)} />
          ))}
        </div>
      ) : (
        <p className="text-gray-500">No {title.toLowerCase()}.</p>
      )}
    </div>
  );

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <Breadcrumb pageName="Faculty Dashboard" />

      {/* Tabs */}
      <div className="flex space-x-4 border-b border-gray-200 mb-6">
        <button
          className={`px-4 py-2 font-medium ${activeTab === "events" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-600"}`}
          onClick={() => setActiveTab("events")}
        >
          Events
        </button>
        <button
          className={`px-4 py-2 font-medium ${activeTab === "excuses" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-600"}`}
          onClick={() => setActiveTab("excuses")}
        >
          Pending Excuses
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "excuses" && (
        <div className="mt-4">
          {pendingExcuses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
              <svg
                className="w-12 h-12 text-gray-300 mb-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3.75m-9.303 3.376a9.038 9.038 0 01-.697-3.5A9 9 0 1112 21a9 9 0 01-8.303-4.874z"
                />
              </svg>
              <p className="text-sm font-medium">No pending excuses</p>
            </div>
          ) : (
            <>
              {/* Table for md+ screens */}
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
                        {excuse.file_path && (
                          <a
                            href={JSON.parse(excuse.file_path)[0]}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 font-medium underline-offset-2 hover:underline"
                          >
                            View File
                          </a>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-500">{new Date(excuse.created_at).toLocaleString()}</td>
                      <td className="px-6 py-4 text-center space-x-2">
                        <button
                          className="px-3 py-1 text-sm font-medium text-white bg-green-500 hover:bg-green-600 rounded-lg shadow-sm transition-colors"
                          onClick={() => handleStatusUpdate(excuse.id, "approved")}
                        >
                          Approve
                        </button>
                        <button
                          className="px-3 py-1 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg shadow-sm transition-colors"
                          onClick={() => handleStatusUpdate(excuse.id, "rejected")}
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Cards for small screens */}
              <div className="md:hidden space-y-4 p-2">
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
                        href={JSON.parse(excuse.file_path)[0]}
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
                        className="flex-1 px-3 py-1 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg shadow-sm transition-colors"
                        onClick={() => handleStatusUpdate(excuse.id, "rejected")}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {activeTab === "events" && (
        <div>
          <Calendar />
          {renderEventSection("Events Today", eventsToday)}
          {renderEventSection("Recent Events", recentEvents)}
          {renderEventSection("Upcoming Events", upcomingEvents)}
        </div>
      )}

      {/* Modal */}
      {selectedEvent && (
        <EventModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          setSnackbar={setSnackbar}
          roleId={user?.role_id}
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

export default FacultyDashboard;
