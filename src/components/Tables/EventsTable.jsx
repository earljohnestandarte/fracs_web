import React, { useState, useEffect } from "react";
import { fetchEventsByOrganization } from "../../api/eventsAPI";
import { MoreVertical, Edit, Trash2, Eye } from "lucide-react";
import Snackbar from "../Snackbars/Snackbar";
import EventModal from "../Modal/EventModal"; 
import Breadcrumb from "../Breadcrumbs/Breadcrumb";

function EventsTable() {
  const [events, setEvents] = useState([]);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null); // ✅ holds modal event
  const [snackbar, setSnackbar] = useState({
    visible: false,
    message: "",
    type: "success",
  });

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    const organizationId = user?.organization_id;

    if (organizationId) {
      fetchEventsByOrganization(organizationId)
        .then((data) => {
          setEvents(data);
        })
        .catch((error) => {
          console.error("Error fetching events:", error);
        });
    }
  }, []);

  return (
    <div className="p-6 ">

      <div className="bg-white border border-gray-200 rounded-2xl shadow-lg p-6 mt-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold text-gray-800">Events</h1>
          
        </div>

        <div className="overflow-hidden rounded-xl border border-gray-200">
          <table className="min-w-full border-collapse">
            <thead className="bg-gray-50 text-gray-600 text-sm">
              <tr>
                <th className="px-6 py-3 text-left font-medium">Event Name</th>
                <th className="px-6 py-3 text-left font-medium">Start Date</th>
                <th className="px-6 py-3 text-left font-medium">End Date</th>
                <th className="px-6 py-3 text-left font-medium">Location</th>
                <th className="px-6 py-3 text-center font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {events.length > 0 ? (
                events.map((event, idx) => (
                  <tr
                    key={event.id}
                    className={`hover:bg-gray-50 transition ${
                      idx % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                    }`}
                  >
                    <td className="px-6 py-4 font-medium">{event.title}</td>
                    <td className="px-6 py-4">{event.start_date}</td>
                    <td className="px-6 py-4">{event.end_date}</td>
                    <td className="px-6 py-4">{event.location}</td>
                    <td className="px-6 py-4 text-center relative">
                      <button
                        onClick={() =>
                          setOpenMenuId(openMenuId === event.id ? null : event.id)
                        }
                        className="p-2 rounded-full hover:bg-gray-200 transition"
                      >
                        <MoreVertical size={18} />
                      </button>

                      {openMenuId === event.id && (
                        <div
                          className={`absolute right-0 w-40 bg-white/90 backdrop-blur-md border border-gray-200 rounded-2xl shadow-md z-50 animate-fadeIn
                            ${
                              events.indexOf(event) >= events.length - 2
                                ? "bottom-10"
                                : "top-10"
                            }`}
                        >
                          <button className="flex items-center gap-2 px-4 py-2 w-full text-left text-sm hover:bg-gray-50">
                            <Edit size={16} /> Edit
                          </button>
                          <button className="flex items-center gap-2 px-4 py-2 w-full text-red-600 text-left text-sm hover:bg-gray-50">
                            <Trash2 size={16} /> Delete
                          </button>
                          <button
                            onClick={() => {
                              setSelectedEvent(event); // ✅ open modal
                              setOpenMenuId(null); // close dropdown
                            }}
                            className="flex items-center gap-2 px-4 py-2 w-full text-left text-sm hover:bg-gray-50"
                          >
                            <Eye size={16} /> View
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-8 text-center text-gray-500"
                  >
                    No events found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ✅ Modal */}
      {selectedEvent && (
        <EventModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          setSnackbar={setSnackbar}
        />
      )}

      {/* ✅ Snackbar */}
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

export default EventsTable;
