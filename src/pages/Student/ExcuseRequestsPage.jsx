import React, { useState, useEffect } from "react";
import { fetchExcusesByStudentId, deleteExcuse, API_BASE_URL } from "../../api/excuseApi";
import { MoreVertical, Edit, Trash2, Download, FileText } from "lucide-react";
import Breadcrumb from "../../components/Breadcrumbs/Breadcrumb";
import ExcuseModal from "../../components/Modal/ExcuseModal";
import Snackbar from "../../components/Snackbars/Snackbar";
import { createPortal } from "react-dom";

function ExcuseRequestsPage() {
  const [excuses, setExcuses] = useState([]);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', type: 'success' });
  const [editingExcuse, setEditingExcuse] = useState(null);

  const handleEdit = (excuse) => setEditingExcuse(excuse);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this excuse?")) return;
    try {
      await deleteExcuse(id);
      setExcuses(prev => prev.filter(e => e.id !== id));
      setSnackbar({ open: true, message: "Excuse deleted successfully!", type: "success" });
    } catch {
      setSnackbar({ open: true, message: "Failed to delete excuse.", type: "error" });
    }
  };

  const handleView = (excuseId) => {
    if (!excuseId) return;
    window.open(`${API_BASE_URL}/excuses/${excuseId}/file/view`, "_blank");
  };

  const handleDownload = (excuseId) => {
    if (!excuseId) return;
    window.open(`${API_BASE_URL}/excuses/${excuseId}/file/download`, "_blank");
  };

  const closeEditModal = () => setEditingExcuse(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    const studentId = parseInt(user?.id);
    if (studentId) {
      fetchExcusesByStudentId(studentId)
        .then(setExcuses)
        .catch((error) => console.error("Error fetching excuse requests", error));
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = () => setOpenMenuId(null);
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const toggleMenu = (id, e) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuPosition({ top: rect.bottom + window.scrollY, left: rect.left + window.scrollX });
    setOpenMenuId(openMenuId === id ? null : id);
  };

  const formatDate = (dateString) =>
    dateString
      ? new Date(dateString).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
      : "";

  const statusStyles = {
    approved: "bg-green-100 text-green-700",
    pending: "bg-yellow-100 text-yellow-700",
    rejected: "bg-red-100 text-red-700",
  };

  const isDesktop = () => window.innerWidth >= 768;

  const renderMenu = (excuse, isMobile = false) => {
    return createPortal(
      <div
        className="absolute z-50 mt-2 w-44 bg-white border border-gray-200 rounded-xl shadow-lg"
        style={{ top: menuPosition.top, left: menuPosition.left, position: "absolute" }}
      >
        <button
          type="button"
          onClick={() => handleEdit(excuse)}
          className={`flex items-center gap-2 px-4 py-2 w-full text-left hover:bg-gray-50 ${isMobile ? "text-xs px-3 py-2" : ""}`}
        >
          <Edit size={isMobile ? 14 : 16} /> Edit
        </button>
        <button
          type="button"
          onClick={() => handleDelete(excuse.id)}
          className={`flex items-center gap-2 px-4 py-2 w-full text-left text-red-500 hover:bg-gray-50 ${isMobile ? "text-xs px-3 py-2" : ""}`}
        >
          <Trash2 size={isMobile ? 14 : 16} /> Delete
        </button>
        <button
          type="button"
          onClick={() => handleDownload(excuse.id)}
          className={`flex items-center gap-2 px-4 py-2 w-full text-left hover:bg-gray-50 ${isMobile ? "text-xs px-3 py-2" : ""}`}
        >
          <Download size={isMobile ? 14 : 16} /> Download
        </button>
      </div>,
      document.body
    );
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <Breadcrumb pageName="Excuse Requests" />
      <h2 className="text-2xl font-bold mb-6 text-gray-900">My Excuse Requests</h2>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-gray-200 shadow-lg bg-white">
        <table className="min-w-full text-sm text-center">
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
          <tbody className="divide-y divide-gray-100">
            {excuses.length ? (
              excuses.map((excuse) => (
                <tr key={excuse.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">{excuse.title}</td>
                  <td className="px-6 py-4 text-gray-700">{excuse.reason}</td>
                  <td className="px-6 py-4 text-gray-600">{excuse.event_title}</td>
                  <td className="px-6 py-4 text-gray-500">{excuse.user_id}</td>
                  <td className="px-6 py-4 text-gray-500">{formatDate(excuse.created_at)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize ${statusStyles[excuse.status] || statusStyles.pending}`}>
                      {excuse.status || "pending"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {excuse.file_path ? (
                      <button
                        type="button"
                        onClick={() => handleView(excuse.id)}
                        className="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium"
                      >
                        <FileText size={14} /> View File
                      </button>
                    ) : (
                      <span className="text-gray-400">No File</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <button onClick={(e) => toggleMenu(excuse.id, e)} className="p-1.5 rounded-lg hover:bg-gray-200 transition">
                      <MoreVertical className="w-5 h-5 text-gray-600" />
                    </button>
                    {openMenuId === excuse.id && isDesktop() && renderMenu(excuse)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="px-6 py-6 text-center text-gray-500">
                  No excuse requests found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="block md:hidden space-y-4">
        {excuses.length ? (
          excuses.map((excuse) => (
            <div key={excuse.id} className="bg-white rounded-2xl border border-gray-200 shadow-md p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-base font-semibold text-gray-900">{excuse.title}</h3>
                  <p className="text-xs text-gray-500">{formatDate(excuse.created_at)}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusStyles[excuse.status] || statusStyles.pending}`}>
                  {excuse.status || "pending"}
                </span>
              </div>
              <div className="space-y-2 text-sm text-gray-700">
                <div><span className="font-medium text-gray-900">Reason:</span> {excuse.reason}</div>
                <div><span className="font-medium text-gray-900">Event:</span> {excuse.event_title}</div>
                <div><span className="font-medium text-gray-900">User ID:</span> {excuse.user_id}</div>
              </div>
              <div className="mt-3">
                {excuse.file_path ? (
                  <button
                    type="button"
                    onClick={() => handleView(excuse.id)}
                    className="flex items-center gap-2 px-4 py-2 w-full text-left hover:bg-gray-50 text-sm font-medium"
                  >
                    <FileText size={16} /> View File
                  </button>
                ) : (
                  <span className="text-gray-400 text-sm">No File</span>
                )}
              </div>
              <div className="mt-4 flex justify-end">
                <button onClick={(e) => toggleMenu(excuse.id, e)} className="p-2 rounded-full hover:bg-gray-100 transition">
                  <MoreVertical className="w-5 h-5 text-gray-500" />
                </button>
                {openMenuId === excuse.id && !isDesktop() && renderMenu(excuse, true)}
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-400 italic py-6">No excuse requests found.</p>
        )}
      </div>

      {editingExcuse && (
        <ExcuseModal
          onClose={closeEditModal}
          organizationId={editingExcuse.organization_id}
          eventId={editingExcuse.event_id}
          setSnackbar={setSnackbar}
          initialData={editingExcuse}
          onUpdate={(updatedExcuse) => {
          setExcuses((prev) =>
            prev.map((e) => (e.id === updatedExcuse.id ? updatedExcuse : e))
          );
        }}
        />
      )}

      {snackbar.open && (
        <Snackbar
          message={snackbar.message}
          type={snackbar.type}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        />
      )}
    </div>
  );
}

export default ExcuseRequestsPage;
