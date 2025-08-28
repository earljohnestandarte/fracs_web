import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { loginUser } from "../../api/authAPI";
import { useNavigate } from "react-router-dom";
import Logo from "../../assets/images/fracs_logo.png";

export const LoginPage = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    loginUser(email, password)
      .then((userData) => {
        login(userData.data);
        const role = parseInt(userData.data.role_id);
        if (role === 1 || role === 2) {
          navigate("/student/dashboard", { replace: true });
        } else if (role === 3 || role === 4) {
          navigate("/faculty/dashboard", { replace: true });
        } else if (role === 5) {
          navigate("/admin/dashboard", { replace: true });
        } else {
          navigate("/", { replace: true });
        }
      })
      .catch((error) => {
        alert("Login failed: " + error.message);
      });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#792121] via-[#8d2578] to-[#a730a1] relative overflow-hidden">
      {/* Animated background shapes */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-pink-300/20 rounded-full mix-blend-multiply blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 -right-40 w-96 h-96 bg-purple-400/20 rounded-full mix-blend-multiply blur-3xl animate-pulse delay-100"></div>

      {/* Login Card */}
      <div className="relative z-10 bg-white border border-white/20 rounded-3xl shadow-2xl max-w-md w-full p-10">
        {/* Logo */}
        <div className="mx-auto w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-xl ring-4 ring-white/30 mb-6 -mt-20">
          <img src={Logo} alt="Fracs Logo" className="w-20 h-20 object-contain" />
        </div>

        <h2 className="text-3xl font-extrabold text-center text-gray-900 tracking-tight mb-2">
          Welcome Back
        </h2>
        <p className="text-center text-gray-500 mb-8">Log in to continue to Fracs Web</p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 rounded-xl border border-gray-200 shadow-sm focus:ring-2 focus:ring-[#B22543] focus:outline-none placeholder-gray-400"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 rounded-xl border border-gray-200 shadow-sm focus:ring-2 focus:ring-[#B22543] focus:outline-none placeholder-gray-400"
            required
          />
          <button
            type="submit"
            className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-[#B22543] to-[#a730a1] shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
          >
            Login
          </button>
        </form>

        <p className="mt-6 text-center text-gray-500">
          Don&apos;t have an account?{" "}
          <a href="/register" className="text-[#B22543] font-semibold hover:underline">
            Sign up
          </a>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;