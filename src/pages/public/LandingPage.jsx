import React from "react";
import { CheckCircle, User, Calendar } from "lucide-react";
import Logo from "../../assets/images/fracs_logo.png"; // Adjust the path to your logo image

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-[#792121] to-[#a730a1] text-white">
        <div className="max-w-7xl mx-auto px-6 py-24 text-center">
          {/* Logo Placeholder */}
          <div className="mx-auto w-28 h-28 bg-white rounded-full flex items-center justify-center shadow-lg mb-8">
            <img src={Logo} alt="Fracs Logo" className="w-20 h-20" />
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">
            Welcome to Fracs Web
          </h1>
          <p className="text-lg sm:text-xl mb-8">
            Fracs Web is your all-in-one platform for managing attendance and clearance easily.
          </p>
          <a
            href="/login"
            className="inline-block px-6 py-3 bg-white text-[#B22543] font-semibold rounded-lg shadow hover:bg-gray-100 transition"
          >
            Get Started
          </a>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">Why Choose Fracs Web?</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {/* Feature Cards */}
          <div className="bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-2xl transition">
            <CheckCircle className="mx-auto w-12 h-12 text-[#B22543] mb-4" />
            <h3 className="font-semibold text-xl mb-2">Simple Attendance</h3>
            <p className="text-gray-600">Mark and track attendance effortlessly with our intuitive interface.</p>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-2xl transition">
            <User className="mx-auto w-12 h-12 text-[#B22543] mb-4" />
            <h3 className="font-semibold text-xl mb-2">User Management</h3>
            <p className="text-gray-600">Manage students, faculty, and admins in one centralized platform.</p>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-2xl transition">
            <Calendar className="mx-auto w-12 h-12 text-[#B22543] mb-4" />
            <h3 className="font-semibold text-xl mb-2">Clearance Tracking</h3>
            <p className="text-gray-600">Keep track of clearances, approvals, and deadlines efficiently.</p>
          </div>
        </div>
      </section>

      {/* Call-to-Action Section */}
      <section className="bg-[#a55283] text-white py-16 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to streamline attendance?</h2>
        <p className="mb-6 text-lg">Sign in and start managing attendance and clearance effortlessly.</p>
        <a
          href="/login"
          className="inline-block px-8 py-3 bg-white text-[#B22543] font-semibold rounded-lg shadow hover:bg-gray-100 transition"
        >
          Login Now
        </a>
      </section>

      {/* Footer */}
      <footer className="bg-gray-100 py-6 text-center text-gray-600">
        &copy; {new Date().getFullYear()} SHIFT. All rights reserved.
      </footer>
    </div>
  );
}
