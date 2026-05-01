/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from "react-router-dom";
import { LogOut, Trophy, LayoutDashboard, Settings as SettingsIcon, User as UserIcon, LogIn, UserPlus, Clock } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { User } from "./types";

// Pages (will create these files next)
import Home from "./pages/Home";
import Login from "./pages/Login";
import QuizPlayer from "./pages/QuizPlayer";
import Result from "./pages/Result";
import Leaderboard from "./pages/Leaderboard";
import Admin from "./pages/Admin";
import SettingsPage from "./pages/Settings";

// --- Auth Context ---

interface AuthContextType {
  user: User | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = (token: string, user: User) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    setUser(user);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// --- Protected Route ---

const ProtectedRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({ children, adminOnly }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && !user.isAdmin) return <Navigate to="/" />;

  return <>{children}</>;
};

// --- Navbar ---

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav id="main-nav" className="bg-white border-b border-gray-100 py-4 px-6 fixed w-full top-0 z-50 backdrop-blur-md bg-white/80">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="bg-black text-white p-2 rounded-lg group-hover:rotate-12 transition-transform duration-300">
            <Trophy size={20} />
          </div>
          <span className="font-sans font-bold text-xl tracking-tight text-gray-900">QuizMaster Pro</span>
        </Link>

        <div className="flex items-center gap-6">
          {user ? (
            <>
              <Link to="/" className="text-gray-500 hover:text-black font-medium transition-colors">Dashboard</Link>
              <Link to="/leaderboard" className="text-gray-500 hover:text-black font-medium transition-colors">Leaderboard</Link>
              <Link to="/settings" className="text-gray-500 hover:text-black font-medium transition-colors flex items-center gap-1">
                <SettingsIcon size={18} /> Settings
              </Link>
              {user.isAdmin && (
                <Link to="/admin" className="text-gray-500 hover:text-black font-medium transition-colors flex items-center gap-1">
                  <LayoutDashboard size={18} /> Admin
                </Link>
              )}
              <div className="h-6 w-px bg-gray-200"></div>
              <div className="flex items-center gap-3">
                <div className="flex flex-col items-end">
                  <span className="text-sm font-semibold text-gray-900">{user.username}</span>
                  <span className="text-[10px] text-gray-400 uppercase tracking-widest">{user.isAdmin ? 'Administrator' : 'Challenger'}</span>
                </div>
                <button 
                  onClick={() => { logout(); navigate('/login'); }}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all duration-300"
                  title="Log out"
                >
                  <LogOut size={20} />
                </button>
              </div>
            </>
          ) : (
            <div className="flex gap-4">
              <Link to="/login" className="px-4 py-2 text-gray-600 font-medium hover:text-black transition-colors">Login</Link>
              <Link to="/login?mode=register" className="px-5 py-2 bg-black text-white rounded-full font-medium hover:shadow-lg hover:shadow-black/10 transition-all">Get Started</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

// --- App Root ---

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900 pt-20">
          <Navbar />
          <main className="max-w-7xl mx-auto px-6 py-12">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/" element={
                  <ProtectedRoute>
                    <Home />
                  </ProtectedRoute>
                } />
                <Route path="/quiz/:id" element={
                  <ProtectedRoute>
                    <QuizPlayer />
                  </ProtectedRoute>
                } />
                <Route path="/result/:id" element={
                  <ProtectedRoute>
                    <Result />
                  </ProtectedRoute>
                } />
                <Route path="/leaderboard" element={
                  <ProtectedRoute>
                    <Leaderboard />
                  </ProtectedRoute>
                } />
                <Route path="/admin" element={
                  <ProtectedRoute adminOnly>
                    <Admin />
                  </ProtectedRoute>
                } />
                <Route path="/settings" element={
                  <ProtectedRoute>
                    <SettingsPage />
                  </ProtectedRoute>
                } />
              </Routes>
            </AnimatePresence>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

