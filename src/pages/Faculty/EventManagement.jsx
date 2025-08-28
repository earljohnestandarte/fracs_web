import React, { useState } from 'react'
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb'
import EventsTable from '../../components/Tables/EventsTable'
import EventForm from '../../components/Forms/EventForm'
import Snackbar from '../../components/Snackbars/Snackbar'

function EventManagement() {
  const [showForm, setShowForm] = useState(false)
  const [snackbar, setSnackbar] = useState({ open: false, message: '', type: 'success' })

  const handleEventCreated = (success, msg) => {
    setSnackbar({
      open: true,
      message: msg,
      type: success ? 'success' : 'error'
    })
    setShowForm(false) // close modal if successful
  }

  return (
    <div className="p-6">
      <Breadcrumb pageName="Events Management" />

      {/* Header + Button */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">Event Management</h1>

        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 
                     text-white font-medium shadow-md hover:shadow-lg hover:from-indigo-600 hover:to-purple-700 
                     focus:ring-4 focus:ring-purple-300 transition-all duration-200 ease-in-out"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Create Event
        </button>
      </div>

      {/* Events Table */}
      <EventsTable />

      {/* Overlay + EventForm */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm">
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl p-6">
            {/* Close Button */}
            <button
              onClick={() => setShowForm(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition"
            >
              ✕
            </button>

            <h2 className="text-xl font-semibold text-gray-800 mb-4">Create New Event</h2>
            <EventForm 
              onClose={() => setShowForm(false)} 
              onSuccess={handleEventCreated} 
            />
          </div>
        </div>
      )}

      {/* Snackbar */}
      {snackbar.open && (
        <Snackbar 
          message={snackbar.message} 
          type={snackbar.type} 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
        />
      )}
    </div>
  )
}

export default EventManagement
