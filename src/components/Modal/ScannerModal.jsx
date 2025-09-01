import React, { useState } from "react";
import { X, Search } from "lucide-react";
import BarcodeScanner from "react-qr-barcode-scanner";

const ScannerModal = ({ onClose, eventId, organizationID, setSnackbar, defaultTab = "scanner" }) => {
  const [activeTab, setActiveTab] = useState(defaultTab); // "scanner" | "search"
  const [scannedData, setScannedData] = useState("");
  const [errorMsg, setErrorMsg] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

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
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Find User
        </h2>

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
              <BarcodeScanner
                width={400}
                height={300}
                delay={300}
                facingMode="environment"
                torch={false}
                stopStream={false}
                onUpdate={(err, result) => {
                  if (result) {
                    setScannedData(result.text);
                    setSnackbar({
                      visible: true,
                      message: "Code scanned successfully!",
                      type: "success",
                    });
                  } else if (err) {
                    setErrorMsg("Scanning error. Try again.");
                    setSnackbar({
                      visible: true,
                      message: "Scanning error.",
                      type: "error",
                    });
                  }
                }}
                onError={(error) => {
                  console.error("Camera error:", error);
                  setErrorMsg("Camera access denied");
                  setSnackbar({
                    visible: true,
                    message: "Camera access denied",
                    type: "error",
                  });
                }}
              />
            </div>

            {/* Display Data */}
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
          <>
            <div className="mb-4">
              <label className="block text-gray-700 mb-1">Search User</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter user ID or name"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 border border-gray-300 rounded-lg p-2"
                />
                <button
                  onClick={() => {
                    if (searchQuery.trim()) {
                      setSnackbar({
                        visible: true,
                        message: `Searching for "${searchQuery}"...`,
                        type: "info",
                      });
                    }
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  Search
                </button>
              </div>
            </div>
          </>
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
