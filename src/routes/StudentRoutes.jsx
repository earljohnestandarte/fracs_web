import React from 'react'
import { Routes, Route } from 'react-router-dom';
import StudentDashboard from '../pages/Student/StudentDashboard';
import AttendancePage from '../pages/Student/AttendancePage';
import ExcuseRequestsPage from '../pages/Student/ExcuseRequestsPage';
import SettingsPage from '../pages/Student/SettingsPage';
import OfficerEventManagement from '../pages/Student/OfficerEventManagement';

function StudentRoutes() {
  return (
    <Routes>
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="excuse_requests" element={<ExcuseRequestsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="events" element={<OfficerEventManagement />} />
    </Routes>
  )
}

export default StudentRoutes