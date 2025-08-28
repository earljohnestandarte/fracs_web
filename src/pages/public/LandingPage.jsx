import React from "react";
import { CheckCircle, User, Calendar } from "lucide-react";
import Logo from "../../assets/images/fracs_logo.png";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-50 via-white to-gray-50">
      {/* HERO */}
      <section className="relative overflow-hidden">
        {/* Background decorative blobs */}
        <div className="absolute -top-20 -left-20 w-[28rem] h-[28rem] bg-pink-300/30 rounded-full mix-blend-multiply blur-3xl animate-pulse" />
        <div className="absolute top-40 -right-32 w-[28rem] h-[28rem] bg-purple-300/30 rounded-full mix-blend-multiply blur-3xl animate-pulse delay-75" />

        <div className="max-w-7xl mx-auto px-6 pt-24 pb-32 relative z-10 text-center">
          {/* Logo */}
          <div className="mx-auto w-28 h-28 bg-white rounded-full flex items-center justify-center shadow-xl ring-4 ring-white/40 mb-8">
            <img src={Logo} alt="Fracs Logo" className="w-20 h-20 object-contain" />
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-[#792121] to-[#a730a1]">
            Welcome to the new Fracs Web
          </h1>
          <p className="mt-6 text-lg sm:text-xl max-w-2xl mx-auto text-gray-600">
            Faster. Sleeker. Smarter. Manage attendance and clearance in one place, beautifully.
          </p>
          <a
            href="/login"
            className="mt-10 inline-block px-8 py-3 bg-gradient-to-r from-[#792121] to-[#a730a1] text-white font-semibold rounded-lg shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
          >
            Get Started
          </a>
        </div>
      </section>

      {/* FEATURES */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <h2 className="text-3xl sm:text-4xl font-bold text-center mb-16">
          What’s New in <span className="text-[#B22543]">Version 2.0</span>
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: <CheckCircle className="mx-auto w-12 h-12 text-[#B22543]" />,
              title: "Smarter Attendance",
              desc: "A cleaner, faster interface that makes marking and tracking attendance effortless."
            },
            {
              icon: <User className="mx-auto w-12 h-12 text-[#B22543]" />,
              title: "Enhanced User Management",
              desc: "New controls and views to manage students, faculty, and admins with ease."
            },
            {
              icon: <Calendar className="mx-auto w-12 h-12 text-[#B22543]" />,
              title: "Streamlined Clearance Tracking",
              desc: "Stay on top of clearances, deadlines, and approvals — all in one dashboard."
            }
          ].map((f, i) => (
            <div
              key={i}
              className="group bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
            >
              <div className="mb-5 transform group-hover:scale-110 transition">{f.icon}</div>
              <h3 className="font-semibold text-xl mb-3">{f.title}</h3>
              <p className="text-gray-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative bg-gradient-to-r from-[#a55283] to-[#8e2b5a] text-white py-20 text-center">
        <div className="max-w-2xl mx-auto relative z-10">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Experience the Upgrade</h2>
          <p className="mb-8 text-lg text-white/90">
            Dive into the new Fracs Web today — smoother, faster, and more intuitive than ever.
          </p>
          <a
            href="/login"
            className="inline-block px-10 py-3 bg-white text-[#B22543] font-semibold rounded-lg shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
          >
            Login Now
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-gray-100 py-6 text-center text-gray-500 text-sm border-t border-gray-200">
        &copy; {new Date().getFullYear()} SHIFT. All rights reserved.
      </footer>
    </div>
  );
}