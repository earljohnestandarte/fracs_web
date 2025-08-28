import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import { AuthProvider } from './context/AuthContext'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/Auth/LoginPage'
import PublicRoutes from './routes/PublicRoutes'
import AdminRoutes from './routes/AdminRoutes'
import ProtectedRoute from './routes/ProtectedRoute'
import StudentRoutes from './routes/StudentRoutes'
import FacultyRoutes from './routes/FacultyRoutes'
import LandingPage from './pages/public/LandingPage'
import DefaultLayout from './layout/DefaultLayout'

function App() {

  return (
    
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Protected */}
          <Route path="/admin/*" element={
            <ProtectedRoute allowedRoles={[5]}>
              <DefaultLayout>
                <AdminRoutes />
              </DefaultLayout>
            </ProtectedRoute>
          } />
          <Route path="/student/*" element={
            <ProtectedRoute allowedRoles={[1, 2]}>
              <DefaultLayout>
                <StudentRoutes />
              </DefaultLayout>
            </ProtectedRoute>
          } />
          <Route path="/faculty/*" element={
            <ProtectedRoute allowedRoles={[3, 4]}>
              <DefaultLayout>
                <FacultyRoutes />
              </DefaultLayout>
            </ProtectedRoute>
          } />

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
