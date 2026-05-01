import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../App";
import { api } from "../services/api";
import { motion } from "motion/react";
import { UserPlus, LogIn, Lock, User as UserIcon } from "lucide-react";

const Login = () => {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<"login" | "register" | "forgot">(
    searchParams.get("mode") === "register" ? "register" : "login"
  );
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      if (mode === "forgot") {
        await api.post("/auth/reset-password", { username, newPassword });
        setSuccess("Password reset successfully. You can now login.");
        setMode("login");
        return;
      }

      if (mode === "register") {
        const response = await api.post("/auth/register", { username, password });
        setSuccess(response.message || "Registration successful! Please login.");
        setMode("login");
        return;
      }

      const { token, user } = await api.post("/auth/login", { username, password });
      login(token, user);
      navigate("/");
    } catch (err: any) {
      setError(err.message || "An error occurred");
    }
  };

  const getTitle = () => {
    if (mode === "register") return "Create an account";
    if (mode === "forgot") return "Reset Password";
    return "Welcome back";
  };

  const getSubtitle = () => {
    if (mode === "register") return "Start your journey to mastery";
    if (mode === "forgot") return "Recover your account access";
    return "Pick up where you left off";
  };

  return (
    <div className="max-w-md mx-auto pt-10">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 rounded-3xl shadow-xl shadow-black/5 border border-gray-100"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-black text-white rounded-2xl flex items-center justify-center mx-auto mb-4">
            {mode === "register" ? <UserPlus size={32} /> : mode === "forgot" ? <Lock size={32} /> : <LogIn size={32} />}
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            {getTitle()}
          </h1>
          <p className="text-gray-500 mt-2">
            {getSubtitle()}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 text-red-500 p-4 rounded-xl text-sm font-medium border border-red-100">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 text-green-600 p-4 rounded-xl text-sm font-medium border border-green-100">
              {success}
            </div>
          )}
          
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 ml-1">Username</label>
            <div className="relative">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-black/5 focus:border-black rounded-xl transition-all outline-none"
                placeholder="Enter your username"
                required
              />
            </div>
          </div>

          {mode !== "forgot" ? (
            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-sm font-semibold text-gray-700">Password</label>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-black/5 focus:border-black rounded-xl transition-all outline-none"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 ml-1">New Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-black/5 focus:border-black rounded-xl transition-all outline-none"
                  placeholder="Enter new password"
                  required
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-black text-white py-4 rounded-xl font-bold hover:shadow-lg hover:shadow-black/20 transform active:scale-[0.98] transition-all"
          >
            {mode === "register" ? "Sign Up" : mode === "forgot" ? "Reset Password" : "Sign In"}
          </button>
        </form>

        <div className="mt-8 text-center flex flex-col gap-3">
          <div className="flex items-center justify-center gap-3 text-sm font-medium">
            <button
              onClick={() => setMode(mode === "register" ? "login" : "register")}
              className="text-gray-500 hover:text-black transition-colors underline underline-offset-4"
            >
              {mode === "register" ? "Sign In" : "Sign Up"}
            </button>
            
            {mode !== "forgot" && (
              <>
                <span className="w-1.5 h-1.5 bg-gray-200 rounded-full"></span>
                <button
                  onClick={() => setMode("forgot")}
                  className="text-gray-500 hover:text-black transition-colors underline underline-offset-4"
                >
                  Forgot Password?
                </button>
              </>
            )}
          </div>
          
          {mode === "forgot" && (
             <button
             onClick={() => setMode("login")}
             className="text-gray-400 hover:text-black text-xs font-bold uppercase tracking-widest transition-colors mt-2"
           >
             Back to login
           </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
