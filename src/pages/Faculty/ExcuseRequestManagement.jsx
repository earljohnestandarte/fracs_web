import React, { useState, useEffect } from "react";
import {
  fetchExcusesByOrganization,
  updateExcuseRequest, API_BASE_URL
} from "../../api/excuseApi";
import Snackbar from "../../components/Snackbars/Snackbar";

function ExcuseRequestManagement() {
  const [excuses, setExcuses] = useState([]);
  const [statusFilter, setStatusFilter] = useState("pending");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [snackbar, setSnackbar] = useState(null);

  const userId = JSON.parse(localStorage.getItem("user"))?.id;
  const organizationId =
    JSON.parse(localStorage.getItem("user"))?.organization_id;

  useEffect(() => {
    const getExcuses = async () => {
      try {
        setLoading(true);
        const data = await fetchExcusesByOrganization(organizationId);
        setExcuses(data);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch excuses.");
      } finally {
        setLoading(false);
      }
    };

    getExcuses();
  }, [organizationId]);

  const handleStatusUpdate = async (excuseId, newStatus) => {
    try {
      await updateExcuseRequest(excuseId, newStatus, userId);

      setExcuses((prev) =>
        prev.map((excuse) =>
          excuse.id === excuseId ? { ...excuse, status: newStatus } : excuse
        )
      );

      setSnackbar({ message: `Excuse ${newStatus}`, type: "success" });
    } catch (err) {
      console.error(err);
      setSnackbar({ message: `Failed to update excuse`, type: "error" });
    }
  };

  const handleView = (excuseId) => {
    if (!excuseId) return;
    window.open(`${API_BASE_URL}/excuses/${excuseId}/file/view`, "_blank");
  };

  const filteredExcuses = excuses
    .filter((excuse) => excuse.status === statusFilter)
    .filter(
      (excuse) =>
        excuse.user_id?.includes(search) ||
        excuse.email?.toLowerCase().includes(search.toLowerCase()) ||
        excuse.event_title?.toLowerCase().includes(search.toLowerCase())
    );

  const statusOptions = [
    { label: "Pending", value: "pending", color: "bg-yellow-100 text-yellow-800" },
    { label: "Approved", value: "approved", color: "bg-green-100 text-green-800" },
    { label: "Rejected", value: "rejected", color: "bg-red-100 text-red-800" },
  ];

  return (
    <div className="p-4 sm:p-6 bg-gray-50 min-h-screen">
      <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">
        Excuse Requests
      </h1>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-6 mb-6">
        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          {statusOptions.map((status) => (
            <button
              key={status.value}
              onClick={() => setStatusFilter(status.value)}
              className={`px-3 sm:px-4 py-1 sm:py-2 rounded-full text-sm font-medium transition ${
                statusFilter === status.value
                  ? `${status.color} font-semibold`
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {status.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="w-full md:w-1/3">
          <input
            type="text"
            placeholder="Search by ID, email, or event..."
            className="w-full p-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm sm:text-base"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-md bg-white">
        {loading ? (
          <div className="p-6 text-center text-gray-500">Loading excuses...</div>
        ) : error ? (
          <div className="p-6 text-center text-red-500">{error}</div>
        ) : filteredExcuses.length === 0 ? (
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
            <p className="text-lg font-medium">No {statusFilter} excuses found</p>
          </div>
        ) : (
          <>
            {/* Table for md+ screens */}
            <table className="hidden md:table min-w-full text-sm">
              <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 text-left">Email</th>
                  <th className="px-4 py-3 text-left">Event</th>
                  <th className="px-4 py-3 text-left">Reason</th>
                  <th className="px-4 py-3 text-left">File</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredExcuses.map((excuse) => (
                  <tr key={excuse.id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3 text-gray-700">{excuse.email}</td>
                    <td className="px-4 py-3 text-gray-700">{excuse.event_title}</td>
                    <td className="px-4 py-3 text-gray-700">{excuse.reason}</td>
                    <td className="px-4 py-3">
                      {excuse.file_path ? (
                        <button
                          type="button"
                          onClick={() => handleView(excuse.id)}
                          className="text-blue-600 hover:text-blue-800 font-medium underline-offset-2 hover:underline text-sm"
                        >
                          View File
                        </button>
                      ) : (
                        <span className="text-gray-400">No file</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {new Date(excuse.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          excuse.status === "pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : excuse.status === "approved"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {excuse.status.charAt(0).toUpperCase() + excuse.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3 space-x-2">
                      {excuse.status === "pending" && (
                        <>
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
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Cards for small screens */}
            <div className="md:hidden space-y-4">
              {filteredExcuses.map((excuse) => (
                <div
                  key={excuse.id}
                  className="bg-white rounded-xl shadow-md p-4 flex flex-col space-y-2"
                >
                  <div className="flex justify-between items-center">
                    <p className="text-gray-500 text-sm">{new Date(excuse.created_at).toLocaleString()}</p>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        excuse.status === "pending"
                          ? "bg-yellow-100 text-yellow-800"
                          : excuse.status === "approved"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {excuse.status.charAt(0).toUpperCase() + excuse.status.slice(1)}
                    </span>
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
                  {excuse.status === "pending" && (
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
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>


      {snackbar && (
        <Snackbar
          message={snackbar.message}
          type={snackbar.type}
          onClose={() => setSnackbar(null)}
        />
      )}
    </div>
  );
}

export default ExcuseRequestManagement;
