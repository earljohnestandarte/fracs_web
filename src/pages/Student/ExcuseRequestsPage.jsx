import React, { useState, useEffect } from "react";
import { fetchExcusesByStudentId } from "../../api/excuseApi";
import { MoreVertical, Edit, Trash2, Download, FileText } from "lucide-react";
import Breadcrumb from "../../components/Breadcrumbs/Breadcrumb";

function ExcuseRequestsPage() {
  const [excuses, setExcuses] = useState([]);
  const [openMenuId, setOpenMenuId] = useState(null);

  const handleEdit = (id) => alert(`Edit excuse with ID: ${id}`);
  const handleDelete = (id) => alert(`Delete excuse with ID: ${id}`);
  const handleDownload = (id) => alert(`Download excuse with ID: ${id}`);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    const studentId = parseInt(user?.id);

    if (studentId) {
      fetchExcusesByStudentId(studentId)
        .then((data) => setExcuses(data))
        .catch((error) =>
          console.error("Error fetching excuse requests", error)
        );
    }
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const statusStyles = {
    approved: "bg-green-100 text-green-700",
    pending: "bg-yellow-100 text-yellow-700",
    rejected: "bg-red-100 text-red-700",
  };

  const getFirstFileUrl = (filePath) => {
    try {
      const files = JSON.parse(filePath);
      return files?.[0] || null;
    } catch {
      return null;
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <Breadcrumb pageName="Excuse Requests" />

      <h2 className="text-2xl font-bold mb-6 text-gray-900">My Excuse Requests</h2>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 shadow-lg bg-white">
        <table className="min-w-full text-sm text-center">
          {/* Table Head */}
          <thead className="bg-gradient-to-r from-gray-100 to-gray-50 text-gray-700 text-xs uppercase tracking-wide">
            <tr>
              <th className="px-6 py-3">Title</th>
              <th className="px-6 py-3">Reason</th>
              <th className="px-6 py-3">Event</th>
              <th className="px-6 py-3">User ID</th>
              <th className="px-6 py-3">Date</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3">File</th>
              <th className="px-6 py-3">Actions</th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-gray-100">
            {excuses.length > 0 ? (
              excuses.map((excuse) => {
                const fileUrl = getFirstFileUrl(excuse.file_path);
                return (
                  <tr
                    key={excuse.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {excuse.title}
                    </td>
                    <td className="px-6 py-4 text-gray-700">{excuse.reason}</td>
                    <td className="px-6 py-4 text-gray-600">{excuse.event_title}</td>
                    <td className="px-6 py-4 text-gray-500">{excuse.user_id}</td>
                    <td className="px-6 py-4 text-gray-500">
                      {formatDate(excuse.created_at)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize ${
                          statusStyles[excuse.status] || statusStyles.pending
                        }`}
                      >
                        {excuse.status || "pending"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {fileUrl ? (
                        <a
                          href={fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium"
                        >
                          <FileText size={14} /> View File
                        </a>
                      ) : (
                        <span className="text-gray-400">No File</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="relative inline-block text-left">
                        <button
                          onClick={() =>
                            setOpenMenuId(
                              openMenuId === excuse.id ? null : excuse.id
                            )
                          }
                          className="p-1.5 rounded-lg hover:bg-gray-200 transition"
                        >
                          <MoreVertical className="w-5 h-5 text-gray-600" />
                        </button>
                        {openMenuId === excuse.id && (
                          <div className="absolute right-0 mt-2 w-44 bg-white border border-gray-200 rounded-xl shadow-lg z-50">
                            <button
                              onClick={() => handleEdit(excuse.id)}
                              className="flex items-center gap-2 px-4 py-2 w-full text-left hover:bg-gray-50"
                            >
                              <Edit size={16} /> Edit
                            </button>
                            <button
                              onClick={() => handleDelete(excuse.id)}
                              className="flex items-center gap-2 px-4 py-2 w-full text-left hover:bg-gray-50"
                            >
                              <Trash2 size={16} /> Delete
                            </button>
                            <button
                              onClick={() => handleDownload(excuse.id)}
                              className="flex items-center gap-2 px-4 py-2 w-full text-left hover:bg-gray-50"
                            >
                              <Download size={16} /> Download
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan="8"
                  className="px-6 py-6 text-center text-gray-500"
                >
                  No excuse requests found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ExcuseRequestsPage;