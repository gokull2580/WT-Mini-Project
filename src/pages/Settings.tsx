import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import { useAuth } from "../App";
import { motion, AnimatePresence } from "motion/react";
import { Save, RefreshCcw, Shield, CheckCircle2, AlertTriangle, Settings as SettingsIcon, Users, Clock, Lock, User as UserIcon } from "lucide-react";

const Settings = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"personal" | "attempts" | "system">("personal");
  const [settings, setSettings] = useState({ defaultDuration: 300, allowRegistration: true });
  const [loading, setLoading] = useState(true);
  const [attempts, setAttempts] = useState<any[]>([]);
  const [message, setMessage] = useState("");
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (user?.isAdmin) {
          const systemSettings = await api.get("/settings");
          setSettings(systemSettings);
        }
        if (user) {
          const userAttempts = await api.get("/my-attempts");
          setAttempts(userAttempts);
        }
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const handleUpdateSettings = async () => {
    try {
      await api.put("/settings", settings);
      setMessage("System settings updated successfully");
      setTimeout(() => setMessage(""), 3000);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleUpdateProfile = async () => {
    if (!newPassword) return;
    try {
      await api.put("/auth/profile", { newPassword });
      setMessage("Profile updated successfully");
      setNewPassword("");
      setTimeout(() => setMessage(""), 3000);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleReset = async () => {
    if (!confirm("This will clear all data and restore defaults. Are you absolutely sure?")) return;
    try {
      const res = await api.post("/admin/reset", {});
      setMessage(res.message);
      api.get("/settings").then(setSettings);
      setTimeout(() => setMessage(""), 3000);
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) return <div className="h-96 flex items-center justify-center font-mono text-xs uppercase tracking-widest text-gray-400 italic">Syncing with server...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-4 mb-2">
             <div className="w-12 h-12 bg-black text-white rounded-2xl flex items-center justify-center">
               <SettingsIcon size={24} />
             </div>
             <h1 className="text-4xl font-black text-gray-900 tracking-tight">Settings</h1>
          </div>
          <p className="text-gray-500 font-medium ml-16">Manage your account and platform preferences.</p>
        </div>

        <div className="bg-gray-100 p-1.5 rounded-2xl flex gap-1 self-start">
          <button
            onClick={() => setActiveTab("personal")}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === "personal" ? "bg-white text-black shadow-sm" : "text-gray-500 hover:text-black"
            }`}
          >
            Profile
          </button>
          <button
            onClick={() => setActiveTab("attempts")}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === "attempts" ? "bg-white text-black shadow-sm" : "text-gray-500 hover:text-black"
            }`}
          >
            Attempts
          </button>
          {user?.isAdmin && (
            <button
              onClick={() => setActiveTab("system")}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                activeTab === "system" ? "bg-white text-black shadow-sm" : "text-gray-500 hover:text-black"
              }`}
            >
              System
            </button>
          )}
        </div>
      </header>

      {message && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-black text-white p-6 rounded-3xl flex items-center gap-4 shadow-2xl shadow-black/20 fixed bottom-8 right-8 z-[100]"
        >
          <CheckCircle2 size={24} />
          <span className="font-bold">{message}</span>
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        {activeTab === "personal" ? (
          <motion.div
            key="personal"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {/* Profile Info - Static Card */}
            <div className="md:col-span-1 bg-white p-8 rounded-[2rem] border border-gray-100 shadow-xl shadow-black/5 flex flex-col items-center text-center">
              <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6 border-4 border-white shadow-inner">
                <UserIcon size={48} className="text-gray-300" />
              </div>
              <h3 className="text-2xl font-black text-gray-900 truncate w-full">{user?.username}</h3>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">
                {user?.isAdmin ? "Administrator" : "Standard User"}
              </p>
              
              <div className="mt-8 w-full space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-tighter">
                  <span className="text-gray-400">Status</span>
                  <span className="text-green-500">Active</span>
                </div>
                <div className="flex justify-between text-xs font-bold uppercase tracking-tighter">
                  <span className="text-gray-400">Total Exams</span>
                  <span className="text-gray-900">{attempts.length}</span>
                </div>
              </div>
            </div>

            {/* Profile Settings - Form Card */}
            <section className="md:col-span-2 bg-white p-8 rounded-[2rem] border border-gray-100 shadow-xl shadow-black/5 space-y-8">
              <div className="flex items-center gap-3 border-b border-gray-50 pb-6">
                <Lock className="text-gray-400" size={24} />
                <h2 className="text-xl font-bold">Security</h2>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Change Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full pl-11 pr-4 py-4 bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-black/5 focus:border-black rounded-2xl transition-all outline-none font-medium text-lg"
                      placeholder="Enter new password"
                    />
                  </div>
                  <p className="text-[10px] text-gray-400 font-medium ml-1 italic">* You will need to sign in again after change</p>
                </div>
              </div>

              <button 
                onClick={handleUpdateProfile}
                disabled={!newPassword}
                className="w-full bg-black text-white py-4 rounded-2xl font-bold hover:shadow-xl hover:-translate-y-0.5 transform active:scale-95 transition-all flex items-center justify-center gap-3 disabled:bg-gray-200 disabled:transform-none disabled:shadow-none mt-4"
              >
                Save Profile <Save size={20} />
              </button>
            </section>
          </motion.div>
        ) : activeTab === "attempts" ? (
          <motion.div
            key="attempts"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {attempts.length === 0 ? (
              <div className="bg-white p-12 rounded-[2rem] border border-gray-100 shadow-xl shadow-black/5 text-center space-y-4">
                <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Clock size={32} className="text-gray-300" />
                </div>
                <h3 className="text-xl font-bold">No attempts yet</h3>
                <p className="text-gray-400 max-w-sm mx-auto">Start your first quiz from the dashboard to see your performance history here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {attempts.sort((a, b) => b.timestamp - a.timestamp).map((attempt) => (
                  <div key={attempt.id} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl shadow-black/5 flex items-center justify-between group hover:border-black/10 transition-all">
                    <div className="flex items-center gap-6">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl shadow-inner ${
                        (attempt.score / attempt.totalQuestions) >= 0.8 ? 'bg-green-50 text-green-600' :
                        (attempt.score / attempt.totalQuestions) >= 0.5 ? 'bg-orange-50 text-orange-600' : 'bg-red-50 text-red-600'
                      }`}>
                        {Math.round((attempt.score / attempt.totalQuestions) * 100)}%
                      </div>
                      <div>
                        <h4 className="font-black text-gray-900 group-hover:text-black transition-colors">{attempt.quizTitle}</h4>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                            <Clock size={12} /> {new Date(attempt.timestamp).toLocaleDateString()}
                          </span>
                          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                            <Shield size={12} /> {attempt.score}/{attempt.totalQuestions} Points
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="hidden md:flex flex-col items-end gap-1">
                      <span className="text-[10px] font-black uppercase tracking-widest text-gray-300">Time Taken</span>
                      <span className="font-mono text-xs font-bold text-gray-900">
                        {Math.floor(attempt.timeTaken / 60)}m {attempt.timeTaken % 60}s
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="system"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* System Settings - Admin Only */}
              <section className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-xl shadow-black/5 space-y-8">
                <div className="flex items-center gap-3 border-b border-gray-50 pb-6">
                  <Shield className="text-gray-400" size={24} />
                  <h2 className="text-xl font-bold">Platform Controls</h2>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center justify-between group">
                    <div>
                      <h4 className="font-bold text-gray-900 flex items-center gap-2">
                        <Users size={16} className="text-gray-400" />
                        Public Registration
                      </h4>
                      <p className="text-xs text-gray-400 font-medium">Allow new users to sign up.</p>
                    </div>
                    <button 
                      onClick={() => setSettings({ ...settings, allowRegistration: !settings.allowRegistration })}
                      className={`w-14 h-8 rounded-full p-1 transition-all duration-500 ${settings.allowRegistration ? 'bg-black' : 'bg-gray-100'}`}
                    >
                      <div className={`w-6 h-6 rounded-full bg-white shadow-sm transform transition-all duration-500 ${settings.allowRegistration ? 'translate-x-6' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  <div className="space-y-3 pt-4">
                    <div>
                      <h4 className="font-bold text-gray-900 flex items-center gap-2">
                        <Clock size={16} className="text-gray-400" />
                        Default Quiz Duration
                      </h4>
                      <p className="text-xs text-gray-400 font-medium">Applied to new challenges.</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <input 
                        type="number"
                        value={settings.defaultDuration}
                        onChange={(e) => setSettings({ ...settings, defaultDuration: parseInt(e.target.value) || 0 })}
                        className="w-full bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-black/5 focus:border-black rounded-xl px-4 py-3 font-bold transition-all outline-none"
                      />
                      <span className="font-bold text-gray-400 uppercase text-[10px] tracking-widest">Sec</span>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={handleUpdateSettings}
                  className="w-full bg-black text-white py-4 rounded-2xl font-bold hover:shadow-xl transition-all flex items-center justify-center gap-3"
                >
                  Update System <CheckCircle2 size={20} />
                </button>
              </section>

              {/* Stats Preview - Extra space filler */}
              <section className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-xl shadow-black/5 flex flex-col justify-center items-center text-center space-y-4">
                 <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mb-2">
                    <Shield size={32} className="text-gray-300" />
                 </div>
                 <h2 className="text-xl font-bold">Admin Console Ready</h2>
                 <p className="text-sm text-gray-400 max-w-xs">Use these tools to maintain system integrity and manage user registration flows.</p>
              </section>
            </div>

            {/* Danger Zone - Admin Only */}
            <section className="bg-white p-10 rounded-[2rem] border border-red-50 shadow-xl shadow-red-900/5 flex flex-col">
              <div className="flex items-center gap-3 border-b border-red-50 pb-6 mb-8">
                <AlertTriangle className="text-red-500" size={24} />
                <h2 className="text-xl font-bold text-red-500">Danger Zone</h2>
              </div>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div className="space-y-2">
                  <p className="text-sm text-gray-900 font-bold leading-relaxed">Restore Factory Defaults</p>
                  <p className="text-sm text-gray-500 leading-relaxed md:max-w-xl">
                    Resetting the system will permanently purge all user data, test history, and custom questions. 
                    The system will be restored to its baseline state with pre-configured web technology quizzes.
                  </p>
                </div>

                <div className="shrink-0 space-y-2">
                  <button 
                    onClick={handleReset}
                    className="w-full md:w-auto px-10 bg-red-50 text-red-600 border border-red-100 py-4 rounded-2xl font-bold hover:bg-red-600 hover:text-white transition-all flex items-center justify-center gap-3"
                  >
                    Reset System <RefreshCcw size={20} />
                  </button>
                  <p className="text-[10px] text-center font-bold text-gray-300 uppercase tracking-widest">Action is irreversible</p>
                </div>
              </div>
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Settings;
