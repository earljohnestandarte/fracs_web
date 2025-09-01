// EventManagement.jsx
import React, { useState } from 'react';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import EventsTable from '../../components/Tables/EventsTable';
import EventForm from '../../components/Forms/EventForm';
import Snackbar from '../../components/Snackbars/Snackbar';

function EventManagement() {
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null); // ✅ track event being edited
  const [snackbar, setSnackbar] = useState({ open: false, message: '', type: 'success' });
  const [refreshKey, setRefreshKey] = useState(0);

  const handleEventSaved = (success, msg) => {
    setSnackbar({
      open: true,
      message: msg,
      type: success ? 'success' : 'error',
    });
    if (success) {
      setShowForm(false);
      setEditingEvent(null);
      setRefreshKey(prev => prev + 1); // 🔑 bump key to refresh EventsTable
    }
  };



  return (
    <div className="p-6">
      <Breadcrumb pageName="Events Management" />

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-800 tracking-tight">Events Management</h1>

        <button
          onClick={() => {
            setEditingEvent(null); // ✅ ensure fresh form
            setShowForm(true);
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 
                     text-white font-semibold shadow-md hover:shadow-lg hover:from-indigo-600 hover:to-purple-700 
                     focus:ring-4 focus:ring-purple-300 transition-all duration-200 ease-in-out"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none"
               viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                  d="M12 4v16m8-8H4" />
          </svg>
          Create Event
        </button>
      </div>

      {/* ✅ Pass setter into EventsTable so it can trigger editing */}
      <EventsTable 
        setSnackbar={setSnackbar} 
        onEdit={(event) => {
          setEditingEvent(event);
          setShowForm(true);
        }} 
        refreshKey={refreshKey} 
      />

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm">
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl p-6">
            <button
              onClick={() => {
                setShowForm(false);
                setEditingEvent(null);
              }}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition"
            >
              ✕
            </button>
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              {editingEvent ? "Edit Event" : "Create New Event"}
            </h2>
            <EventForm
              onClose={() => {
                setShowForm(false);
                setEditingEvent(null);
              }}
              onSuccess={handleEventSaved}
              mode={editingEvent ? "update" : "create"}
              initialData={editingEvent} 
            />
          </div>
        </div>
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

export default EventManagement;
