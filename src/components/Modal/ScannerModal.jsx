import React, { useState, useEffect, useRef } from "react";
import { X, Loader2 } from "lucide-react";
import { Html5QrcodeScanner } from "html5-qrcode";
import {
  fetchUserLimitOrganization,
  searchUsersInOrganization, markUserAttendance
} from "../../api/usersApi";

const ScannerModal = ({ onClose, eventId, organizationId, setSnackbar, defaultTab = "search" }) => {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [scannedData, setScannedData] = useState("");
  const [errorMsg, setErrorMsg] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [userResult, setUserResult] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [attendanceLoading, setAttendanceLoading] = useState(false); 

  const searchTimeout = useRef(null);

  const current_user = JSON.parse(localStorage.getItem('user'))

  const fetchUser = async (userId) => {
    try {
      setLoading(true);
      const res = await fetchUserLimitOrganization(userId, organizationId);
      setUserResult(res.data);
      setSnackbar({
        visible: true,
        message: "User retrieved successfully!",
        type: "success",
      });
    } catch (error) {
      setUserResult(null);
      setSnackbar({
        visible: true,
        message: "User not found in this organization.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const markAttendance = async (userId, recordedBy) => {
    if (!eventId) {
      setSnackbar({
        visible: true,
        message: "Event ID is missing!",
        type: "error",
      });
      return;
    }

    try {
      setAttendanceLoading(true);
      const res = await markUserAttendance(userId, parseInt(eventId), recordedBy);
      setSnackbar({
        visible: true,
        message: res.message || "Attendance marked successfully!",
        type: "success",
      });
    } catch (error) {
      setSnackbar({
        visible: true,
        message: "Failed to mark attendance.",
        type: "error",
      });
    } finally {
      setAttendanceLoading(false);
    }
  };


  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    if (searchTimeout.current) clearTimeout(searchTimeout.current);

    searchTimeout.current = setTimeout(async () => {
      try {
        setLoading(true);
        const res = await searchUsersInOrganization(searchQuery, organizationId);
        setSearchResults(res.data || []);
      } catch (error) {
        console.error("Search failed:", error);
        setSearchResults([]);
      } finally {
        setLoading(false);
      }
    }, 800);

    return () => clearTimeout(searchTimeout.current);
  }, [searchQuery, organizationId]);

  useEffect(() => {
    if (activeTab !== "scanner") return;

    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: { width: 300, height: 300 } },
      false
    );

    scanner.render(
      (decodedText) => {
        if (decodedText !== scannedData) {
          setScannedData(decodedText);
          fetchUser(decodedText);
          setSnackbar({
            visible: true,
            message: "Code scanned successfully!",
            type: "success",
          });
        }
      },
      (error) => {
        console.warn("Scanning error:", error);
      }
    );

    return () => {
      scanner.clear().catch((err) =>
        console.error("Failed to clear scanner:", err)
      );
    };
  }, [activeTab, scannedData]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-8 relative border border-gray-100 animate-slideUp">
        {/* Close Button */}
        <button
          className="absolute top-5 right-5 text-gray-400 hover:text-gray-700 transition-colors"
          onClick={onClose}
        >
          <X className="w-6 h-6" />
        </button>

        {/* Title */}
        <h2 className="text-3xl font-bold text-gray-900 mb-6 tracking-tight">
          Find User
        </h2>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          {["scanner", "search"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-center font-medium transition-colors ${
                activeTab === tab
                  ? "border-b-2 border-blue-600 text-blue-600"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Scanner Tab */}
        {activeTab === "scanner" && (
          <>
            <div className="flex justify-center mb-6">
              <div
                id="qr-reader"
                className="rounded-lg overflow-hidden shadow-md border border-gray-200"
                style={{ width: "400px" }}
              ></div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Scanned Data
              </label>
              <input
                type="text"
                value={scannedData || errorMsg || ""}
                readOnly
                className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </>
        )}

        {/* Search Tab */}
        {activeTab === "search" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search User
            </label>
            <input
              type="text"
              placeholder="Enter student ID or email"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {loading && (
              <div className="flex items-center gap-2 text-gray-500 mt-3 text-sm">
                <Loader2 className="w-4 h-4 animate-spin" /> Searching...
              </div>
            )}
            <div className="mt-4 max-h-72 overflow-y-auto space-y-2">
              {searchResults.length === 0 && searchQuery && !loading && (
                <p className="text-gray-500 text-center py-4">
                  No users found.
                </p>
              )}
              {searchResults.map((user) => (
                <li
                  key={user.id}
                  className="flex flex-col sm:flex-row sm:justify-between sm:items-center bg-white shadow-sm hover:shadow-md transition-all rounded-lg p-4 border border-gray-200"
                >
                  <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center sm:gap-4">
                    <span className="font-medium text-gray-800 truncate">{user.email}</span>
                    <span className="text-sm text-gray-500 truncate">({user.id})</span>
                  </div>
                  <button
                    onClick={() => markAttendance(parseInt(user.id), parseInt(current_user?.id))} // pass user.id as recordedBy
                    disabled={attendanceLoading}
                    className={`mt-3 sm:mt-0 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 ${
                      attendanceLoading ? "opacity-70 cursor-not-allowed" : ""
                    }`}
                  >
                    {attendanceLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    Mark Attendance
                  </button>
                </li>
              ))}
            </div>
          </div>
        )}

        {/* User Result */}
        {userResult && (
          <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg shadow-sm flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div className="flex-1 min-w-0">
              <p className="text-gray-800 font-medium truncate">{userResult.email}</p>
              <p className="text-gray-500 text-sm truncate">ID: {userResult.id}</p>
            </div>
            <button
              onClick={() => markAttendance(userResult.id, parseInt(current_user?.id))} // pass logged-in user as recordedBy
              disabled={attendanceLoading}
              className={`px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 ${
                attendanceLoading ? "opacity-70 cursor-not-allowed" : ""
              }`}
            >
              {attendanceLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              Mark Attendance
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="flex justify-end gap-4 mt-8">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScannerModal;