import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { loginUser } from "../../api/authApi";
import { useNavigate } from "react-router-dom";
import Logo from "../../assets/images/fracs_logo.png";
import { Eye, EyeOff } from "lucide-react";

export const LoginPage = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();

  const greeting = new Date().getHours() < 12 ? "Good morning" : "Welcome back";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const userData = await loginUser(email, password);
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
    } catch (error) {
      setErrorMsg("Login failed: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#792121] via-[#8d2578] to-[#a730a1] relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('/biometric-pattern.svg')] bg-cover opacity-10 animate-pulse"></div>

      <div className="relative z-10 bg-white/20 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl max-w-md w-full p-10 animate-fadeIn">
        <div className="mx-auto w-28 h-28 bg-white rounded-full flex items-center justify-center shadow-xl ring-4 ring-white/30 mb-6 -mt-20">
          <img src={Logo} alt="FRACS Logo" className="w-20 h-20 object-contain animate-pulse-slow" />
        </div>

        <h2 className="text-3xl font-extrabold text-center text-gray-950 mb-2">{greeting}</h2>
        <p className="text-center text-[#fce8ff] mb-8">Log in to continue to FRACS Web</p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-white">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 rounded-xl border text-white border-gray-300 shadow-sm focus:ring-2 focus:ring-[#B22543] focus:outline-none placeholder-[#d9c3e5]"
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-white">Password</label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 rounded-xl border text-white border-gray-300 shadow-sm focus:ring-2 focus:ring-[#B22543] focus:outline-none placeholder-[#d9c3e5] pr-12"
                placeholder="Enter password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-[#6f3b6f] hover:text-[#B22543] "
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="text-red-400 text-sm text-center">{errorMsg}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-xl border border-gray-300 font-semibold text-white bg-gradient-to-r from-[#B22543] to-[#a730a1] shadow-lg hover:shadow-xl transition-all ${
              loading ? "opacity-50 cursor-not-allowed" : "hover:-translate-y-0.5"
            }`}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="mt-6 text-center text-[#fce8ff]">
          Don’t have an account?{" "}
          <a href="/register" className="text-[#460e2f] font-semibold hover:underline">Sign up</a>
        </p>

        <p className="mt-4 text-center text-xs text-[#d9c3e5]">
          Secure Login · <a href="/privacy" className="underline text-[#fce8ff]">Privacy Policy</a>
        </p>
      </div>
    </div>

  );
};

export default LoginPage;