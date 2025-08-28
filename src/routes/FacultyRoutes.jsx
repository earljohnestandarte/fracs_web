import React from 'react'
import { Routes, Route } from 'react-router-dom';
import FacultyDashboard from '../pages/Faculty/FacultyDashboard';
import EventManagement from '../pages/Faculty/EventManagement';
import SettingsPage from '../pages/Faculty/SettingsPage';
import UserManagement from '../pages/Faculty/UserManagement';
import RolesManagement from '../pages/Faculty/RolesManagement';
import AttendanceManagement from '../pages/Faculty/AttendanceManagement';
import ExcuseRequestManagement from '../pages/Faculty/ExcuseRequestManagement';

function FacultyRoutes() {
  return (
    <>
        <Routes>
            <Route path="dashboard" element={<FacultyDashboard />} />
            <Route path="events" element={<EventManagement />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="roles" element={<RolesManagement />} />
            <Route path="attendance" element={<AttendanceManagement />} />
            <Route path="excuse-request" element={<ExcuseRequestManagement />} />
            <Route path="settings" element={<SettingsPage />} />
        </Routes>
    </>
  )
}

export default FacultyRoutes