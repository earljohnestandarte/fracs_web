import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { loginUser } from "../../api/authAPI";
import { useNavigate } from "react-router-dom";
import Logo from "../../assets/images/fracs_logo.png"; // Adjust the path to your logo image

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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-[#792121] to-[#a730a1] p-6 border">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-10 relative border-2 border-[#B22543]">
        {/* Logo */}
        <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 ">
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-lg border-2 border-[#B22543]">
            <img src={Logo} alt="Fracs Logo" className="w-20 h-20" />
          </div>
        </div>

        <h2 className="text-3xl font-bold mb-6 mt-16 text-center text-gray-800">
          Welcome Back
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-maroon-500 focus:outline-none"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-maroon-500 focus:outline-none"
            required
          />
          <button
            type="submit"
            className="w-full bg-[#B22543] text-white p-3 rounded-lg font-semibold hover:bg-maroon-700 transition"
          >
            Login
          </button>
        </form>

        <p className="mt-6 text-center text-gray-500">
          Don't have an account?{" "}
          <a href="/register" className="text-[#B22543] font-semibold hover:underline">
            Sign up
          </a>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
