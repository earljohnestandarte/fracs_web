import React, { useState } from "react";
import { X, Upload } from "lucide-react";
import { createExcuse } from "../../api/excuseApi"; 
import Snackbar from "../Snackbars/Snackbar";

const ExcuseModal = ({ onClose, organizationId, eventId, setSnackbar }) => {
  const [files, setFiles] = useState([]);
  const [title, setTitle] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  const allowedTypes = [
        "application/pdf",
        "application/msword", 
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document", 
        "image/jpeg",
        "image/png",
        "text/plain",
    ];

    const handleFileChange = (e) => {
        const filteredFiles = Array.from(e.target.files).filter((file) =>
            allowedTypes.includes(file.type)
    );
        setFiles([...files, ...filteredFiles]);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const droppedFiles = Array.from(e.dataTransfer.files).filter((file) =>
            allowedTypes.includes(file.type)
        );
        setFiles([...files, ...droppedFiles]);
    };


  const handleRemoveFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {

        const formData = new FormData();

        const user = JSON.parse(localStorage.getItem("user"));
        const userId = parseInt(user?.id); // Assuming user object has an id field
        formData.append("title", title);
        formData.append("reason", reason);
        formData.append("organization_id", organizationId);
        formData.append("event_id", eventId);
        formData.append("user_id", userId);

        files.forEach((file, index) => {
            formData.append("excuse_file[]", file); // array of files
        });

        try {
            const response = await createExcuse(formData);
            setSnackbar({ visible: true, message: "Excuse submitted successfully!", type: "success" });
            onClose();
        } catch (error) {
            setSnackbar({ visible: true, message: "Failed to submit excuse.", type: "error" });
        }
    };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-8 relative">
        <button
          className="absolute top-5 right-5 text-gray-500 hover:text-gray-800"
          onClick={onClose}
        >
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-2xl font-bold text-gray-900 mb-6">Submit Excuse</h2>

        {/* Title */}
        <div className="mb-4">
          <label className="block text-gray-700 mb-1">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2"
          />
        </div>

        {/* Reason */}
        <div className="mb-4">
          <label className="block text-gray-700 mb-1">Reason</label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2"
            rows={3}
          />
        </div>

        {/* File Upload */}
        <div
          className="w-full border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-500 transition mb-4"
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
        >
          <Upload className="mx-auto w-10 h-10 text-gray-400 mb-3" />
          <p className="text-gray-600 mb-2">
            Drag & drop your file here, or{" "}
            <label className="text-blue-600 cursor-pointer underline">
              browse
              <input
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.jpeg,.jpg,.png,.txt"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
          </p>
          <p className="text-xs text-gray-400">PDF, DOC, or Image files</p>
        </div>

        {/* File Preview */}
        {files.length > 0 && (
          <div className="mb-4">
            <h3 className="font-medium text-gray-800 mb-2">Attached Files:</h3>
            <ul className="space-y-2">
              {files.map((file, i) => (
                <li
                  key={i}
                  className="flex items-center justify-between text-sm bg-gray-50 px-3 py-2 rounded-md border"
                >
                  <span>{file.name}</span>
                  <button
                    onClick={() => handleRemoveFile(i)}
                    className="text-red-500 hover:underline"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end gap-4 mt-6">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-6 py-2 rounded-lg bg-[#232443] text-white hover:bg-[#50507a] transition disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExcuseModal;
