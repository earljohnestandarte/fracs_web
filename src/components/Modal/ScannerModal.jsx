import React, { useState, useEffect } from "react";
import { X, Search } from "lucide-react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { fetchUserLimitOrganization } from "../../api/usersApi";

const ScannerModal = ({
  onClose,
  eventId,
  organizationId,
  setSnackbar,
  defaultTab = "scanner",
}) => {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [scannedData, setScannedData] = useState("");
  const [errorMsg, setErrorMsg] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [userResult, setUserResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // 🔹 Fetch function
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

  // 🔹 Initialize QR Scanner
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
        // ignore "NotFoundException" and similar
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-8 relative">
        {/* Close Button */}
        <button
          className="absolute top-5 right-5 text-gray-500 hover:text-gray-800"
          onClick={onClose}
        >
          <X className="w-6 h-6" />
        </button>

        {/* Title */}
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Find User</h2>

        {/* Tabs */}
        <div className="flex border-b mb-6">
          <button
            onClick={() => setActiveTab("scanner")}
            className={`flex-1 py-2 text-center font-medium ${
              activeTab === "scanner"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Scanner
          </button>
          <button
            onClick={() => setActiveTab("search")}
            className={`flex-1 py-2 text-center font-medium ${
              activeTab === "search"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Search
          </button>
        </div>

        {/* Scanner Tab */}
        {activeTab === "scanner" && (
          <>
            <div className="flex justify-center mb-4">
              {/* 👇 this div will host the camera */}
              <div id="qr-reader" style={{ width: "400px" }}></div>
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 mb-1">Scanned Data</label>
              <input
                type="text"
                value={scannedData || errorMsg || ""}
                readOnly
                className="w-full border border-gray-300 rounded-lg p-2 bg-gray-50 text-gray-800"
              />
            </div>
          </>
        )}

        {/* Search Tab */}
        {activeTab === "search" && (
          <div className="mb-4">
            <label className="block text-gray-700 mb-1">Search User</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter user ID"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 border border-gray-300 rounded-lg p-2"
              />
              <button
                onClick={() => {
                  if (searchQuery.trim()) {
                    fetchUser(searchQuery.trim());
                  }
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                disabled={loading}
              >
                <Search className="w-4 h-4" />
                {loading ? "Searching..." : "Search"}
              </button>
            </div>
          </div>
        )}

        {/* User Result */}
        {userResult && (
          <div className="p-4 border rounded-lg bg-gray-50 mt-4">
            <h3 className="font-semibold text-gray-800 mb-2">User Details</h3>
            <p><span className="font-medium">ID:</span> {userResult.id}</p>
            <p><span className="font-medium">Email:</span> {userResult.email}</p>
            <p><span className="font-medium">Program:</span> {userResult.program}</p>
            <p><span className="font-medium">Year:</span> {userResult.year_level}</p>
            <p><span className="font-medium">Role:</span> {userResult.role}</p>
            <p><span className="font-medium">Organization:</span> {userResult.organization_name}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end gap-4 mt-6">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScannerModal;
