import React, { useState, useEffect } from "react";
import { fetchExcusesByStudentId } from "../../api/excuseApi";
import { MoreVertical, Edit, Trash2, Download } from "lucide-react";
import Breadcrumb from "../../components/Breadcrumbs/Breadcrumb";

function ExcuseRequestsPage() {
  const [excuses, setExcuses] = useState([]);
  const [openMenuId, setOpenMenuId] = useState(null);

  const handleEdit = (id) => {
    alert(`Edit excuse with ID: ${id}`);
  };

  const handleDelete = (id) => {
    alert(`Delete excuse with ID: ${id}`);
  };

  const handleDownload = (id) => {
    alert(`Download excuse with ID: ${id}`);
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    const studentId = parseInt(user?.id);

    if (studentId) {
      fetchExcusesByStudentId(studentId)
        .then((data) => {
          setExcuses(data);
        })
        .catch((error) => {
          console.error("error fetching excuse requests" + error);
        });
    }
  }, []);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Breadcrumb */}
      <Breadcrumb pageName={"Excuse Requests"} />

      {/* Title */}
      <h2 className="text-2xl font-bold mb-6 text-gray-900 tracking-tight">
        My Excuse Requests
      </h2>

      {/* Table Container */}
      <div className="overflow-hidden bg-white/60 backdrop-blur-md border border-gray-200 rounded-2xl p-6 shadow-md">
        {/* Header */}
        <div className="grid grid-cols-6 gap-4 px-6 py-3 text-sm font-semibold text-gray-600 border-b sticky top-0">
          <span>Title</span>
          <span>Reason</span>
          <span>Event ID</span>
          <span>User ID</span>
          <span>Status</span>
          <span className="text-right">Actions</span>
        </div>

        {/* Rows */}
        <div className="divide-y">
          {excuses.map((excuse) => (
            <div
              key={excuse.id}
              className="relative grid grid-cols-6 gap-4 px-6 py-4 items-center text-sm transition hover:bg-gray-50"
            >
              {/* Data */}
              <span className="truncate font-medium text-gray-900">
                {excuse.title}
              </span>
              <span className="truncate text-gray-700">{excuse.reason}</span>
              <span className="text-gray-500">{excuse.event_id}</span>
              <span className="text-gray-500">{excuse.user_id}</span>

              {/* Status Badge */}
              <span
                className={`px-3 py-1.5 rounded-xl text-xs font-medium w-fit ${
                  excuse.status === "approved"
                    ? "bg-green-100 text-green-700"
                    : excuse.status === "pending"
                    ? "bg-yellow-100 text-yellow-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {excuse.status || "pending"}
              </span>

              {/* Actions */}
              <div className="flex justify-end relative">
                <button
                  onClick={() =>
                    setOpenMenuId(openMenuId === excuse.id ? null : excuse.id)
                  }
                  className="p-1.5 rounded-lg hover:bg-gray-200 transition"
                >
                  <MoreVertical className="w-5 h-5 text-gray-600" />
                </button>

                {/* Dropdown Menu */}
                {openMenuId === excuse.id && (
                  <div
                    className={`absolute right-0 w-40 bg-white/60 backdrop-blur-md border border-gray-200 rounded-2xl shadow-md z-50 animate-fadeIn
                      ${excuses.indexOf(excuse) >= excuses.length - 2 ? "bottom-10" : "top-10"}`}
                  >
                    <button
                      onClick={() => handleEdit(excuse.id)}
                      className="flex items-center gap-2 px-4 py-2 w-full text-left text-sm hover:bg-gray-50"
                    >
                      <Edit size={16} /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(excuse.id)}
                      className="flex items-center gap-2 px-4 py-2 w-full text-left text-sm hover:bg-gray-50"
                    >
                      <Trash2 size={16} /> Delete
                    </button>
                    <button
                      onClick={() => handleDownload(excuse.id)}
                      className="flex items-center gap-2 px-4 py-2 w-full text-left text-sm hover:bg-gray-50"
                    >
                      <Download /> Download
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ExcuseRequestsPage;
