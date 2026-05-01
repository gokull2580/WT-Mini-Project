import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { Quiz, Attempt } from "../types";
import { useAuth } from "../App";
import { motion } from "motion/react";
import { Play, Clock, BookOpen, ChevronRight, Activity, Award, CheckCircle } from "lucide-react";

interface MyAttempt extends Attempt {
  quizTitle: string;
}

const Home = () => {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [myAttempts, setMyAttempts] = useState<MyAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/quizzes"),
      api.get("/my-attempts")
    ]).then(([quizzesData, attemptsData]) => {
      setQuizzes(quizzesData);
      setMyAttempts(attemptsData);
    }).finally(() => setLoading(false));
  }, []);

  const totalScore = myAttempts.reduce((acc, curr) => acc + curr.score, 0);
  const avgAccuracy = myAttempts.length > 0 
    ? Math.round((totalScore / myAttempts.reduce((acc, curr) => acc + curr.totalQuestions, 0)) * 100)
    : 0;

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 space-y-4">
      <div className="w-12 h-12 border-4 border-black/10 border-t-black rounded-full animate-spin"></div>
      <p className="text-gray-500 font-medium font-mono text-sm uppercase tracking-widest">Waking up the system...</p>
    </div>
  );

  return (
    <div className="space-y-16 relative">
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-gray-200/50 rounded-full blur-3xl -z-10"></div>
      
      {/* Welcome & Quick Stats */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
        <div className="max-w-xl">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-5xl font-black tracking-tight text-gray-900 leading-tight"
          >
            Welcome back,<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-400 to-black">{user?.username}</span>
          </motion.h1>
          <p className="mt-4 text-xl text-gray-500 font-medium">
            Master the web technology curriculum with targeted practice.
          </p>
        </div>

        <div className="flex gap-4">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xl shadow-black/5 flex-1 min-w-[140px]">
            <div className="w-10 h-10 bg-black text-white rounded-xl flex items-center justify-center mb-4">
              <Activity size={20} />
            </div>
            <span className="block text-2xl font-black">{myAttempts.length}</span>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Tests Taken</span>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xl shadow-black/5 flex-1 min-w-[140px]">
            <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center mb-4">
              <Award size={20} />
            </div>
            <span className="block text-2xl font-black">{avgAccuracy}%</span>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Avg. Accuracy</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main Quiz List */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <Play size={24} /> Available Quizzes
            </h2>
            <span className="text-xs font-bold text-gray-400 bg-gray-100 px-3 py-1 rounded-full uppercase tracking-wider">
              {quizzes.length} New Challenges
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {quizzes.map((quiz, index) => (
              <motion.div
                key={quiz.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
                className="group bg-white rounded-3xl p-6 border border-gray-100 shadow-xl shadow-black/5 hover:border-black hover:shadow-2xl hover:shadow-black/10 transition-all duration-500"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center group-hover:bg-black group-hover:text-white transition-colors duration-500">
                    <BookOpen size={24} />
                  </div>
                  <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-full text-[10px] font-bold text-gray-400 uppercase">
                    <Clock size={12} />
                    {Math.floor(quiz.duration / 60)}m
                  </div>
                </div>
                
                <h3 className="text-xl font-bold text-gray-900 mb-2 truncate">{quiz.title}</h3>
                <p className="text-sm text-gray-500 mb-6 line-clamp-2">{quiz.description}</p>
                
                <Link
                  to={`/quiz/${quiz.id}`}
                  className="flex items-center justify-center gap-2 w-full bg-black text-white py-3 rounded-xl font-bold hover:gap-4 transition-all"
                >
                  Start <ChevronRight size={18} />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Sidebar: Personal History */}
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <Activity size={24} /> My History
            </h2>
          </div>

          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-xl shadow-black/5 overflow-hidden">
            <div className="p-2 divide-y divide-gray-50">
              {myAttempts.length > 0 ? (
                myAttempts.slice(0, 5).map((attempt, index) => (
                  <div key={index} className="p-4 hover:bg-gray-50 transition-colors rounded-2xl group">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-bold text-sm text-gray-900 truncate max-w-[140px]">{attempt.quizTitle}</h4>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                        (attempt.score / attempt.totalQuestions >= 0.8) ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {Math.round((attempt.score / attempt.totalQuestions) * 100)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-gray-400 font-medium">
                      <div className="flex items-center gap-1">
                        <CheckCircle size={10} />
                        {attempt.score}/{attempt.totalQuestions} correctly
                      </div>
                      <span>{new Date(attempt.completedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-gray-400 italic text-sm">
                  No records yet.<br />Take your first quiz!
                </div>
              )}
            </div>
            {myAttempts.length > 5 && (
              <div className="p-4 bg-gray-50 text-center">
                <button className="text-xs font-bold text-gray-400 hover:text-black uppercase tracking-widest hover:underline transition-all">View Full Log</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;

