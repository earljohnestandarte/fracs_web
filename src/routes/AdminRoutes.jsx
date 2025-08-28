import React from 'react'
import { Routes, Route } from 'react-router-dom';
import LogsPage from '../pages/admin/LogsPage';
import AdminDashboard from '../pages/admin/AdminDashboard';
import UserManagement from '../pages/admin/UserManagement';
import EventManagement from '../pages/admin/EventManagement';
import SettingsPage from '../pages/admin/SettingsPage'; 

function AdminRoutes() {
  return (
    <>
        <Routes>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="events" element={<EventManagement />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="logs" element={<LogsPage />} />
        </Routes>
    </>
  )
}

export default AdminRoutes