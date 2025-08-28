import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '../pages/Auth/LoginPage';
import { useAuth } from '../context/AuthContext';
// import { ForgotPasswordPage } from '../pages/Auth/ForgotPasswordPage';
import LandingPage from '../pages/public/LandingPage';
// import RegisterPage from '../pages/Auth/RegisterPage';
// import UnauthorizedPage from '../pages/Auth/UnauthorizedPage';

export default function PublicRoutes() {
    // const { user } = useAuth();
    
    // // Redirect authenticated users to dashboard (change '/dashboard' to your actual dashboard route)
    // if (user?.data?.role_id) {
    //     const role = user.data.role_id;
    //     if (role === 1 || role === 2) {
    //         console.log("Student Role Detected");
    //         return <Navigate to="/student/dashboard" replace />;
    //     } else if (role === 3 || role === 4) {
    //         return <Navigate to="/faculty/dashboard" replace />;
    //     } else if (role === 5) {
    //         return <Navigate to="/admin/dashboard" replace />;
    //     } else
    //         return <Navigate to="/" replace />;
    // }
    return (
        <Routes>
            {/* Landing Page */}
            <Route path="/" element={<LandingPage />} />

            {/* Authentication */}
            <Route path="/login" element={<LoginPage />} />
            {/* <Route path="/register" element={<RegisterPage />} /> */}
            {/* <Route path="/forgot-password" element={<ForgotPasswordPage />} /> */}

            {/* Unauthorized */}
            {/* <Route path="/unauthorized" element={<UnauthorizedPage />} /> */}

            {/* Catch all - redirect to landing */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}