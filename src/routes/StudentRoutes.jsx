import React from 'react'
import { Routes, Route } from 'react-router-dom';
import StudentDashboard from '../pages/Student/StudentDashboard';
import AttendancePage from '../pages/Student/AttendancePage';
import ExcuseRequestsPage from '../pages/Student/ExcuseRequestsPage';
import SettingsPage from '../pages/Student/SettingsPage';
import OfficerEventManagement from '../pages/Student/OfficerEventManagement';
import OrgAttendanceManagement from '../pages/Student/OrgAttendanceManagement';
import OfficerUserManagement from '../pages/Student/OfficerUserManagement';

function StudentRoutes() {
  return (
    <Routes>
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="excuse-requests" element={<ExcuseRequestsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="events" element={<OfficerEventManagement />} />
        <Route path="organization-attendance" element={<OrgAttendanceManagement />} />
        <Route path="organization/users" element={<OfficerUserManagement />} />
    </Routes>
  )
}

export default StudentRoutes