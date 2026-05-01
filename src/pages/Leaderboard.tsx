import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import { LeaderboardEntry } from "../types";
import { useAuth } from "../App";
import { motion } from "motion/react";
import { Trophy, Medal, Award, User, Star, Calendar } from "lucide-react";

const Leaderboard = () => {
  const { user } = useAuth();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/leaderboard").then(setEntries).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 animate-pulse">
      <Trophy size={48} className="text-gray-200 mb-4" />
      <div className="h-4 w-48 bg-gray-100 rounded-full"></div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      <header className="text-center space-y-4">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-20 h-20 bg-amber-100 text-amber-500 rounded-[2rem] flex items-center justify-center mx-auto"
        >
          <Trophy size={40} />
        </motion.div>
        <h1 className="text-5xl font-black text-gray-900 tracking-tight">Top Hall of Fame</h1>
        <p className="text-gray-500 text-lg">The absolute masters of the web technology curriculum.</p>
      </header>

      {/* Podium for top 3 */}
      <div className="flex flex-col md:flex-row items-end justify-center gap-6 pt-10 pb-16">
        {entries.slice(0, 3).map((entry, index) => {
          const rank = index + 1;
          const config = [
            { icon: <Medal size={24} />, color: 'bg-amber-400', height: 'h-48', order: 'order-2' },
            { icon: <Award size={24} />, color: 'bg-gray-400', height: 'h-36', order: 'order-1' },
            { icon: <Award size={24} />, color: 'bg-amber-600', height: 'h-28', order: 'order-3' }
          ][index];

          return (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`flex flex-col items-center gap-4 ${config.order} w-full md:w-1/3`}
            >
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-white shadow-lg flex items-center justify-center border-2 border-gray-50 overflow-hidden">
                  <User size={32} className="text-gray-300" />
                </div>
                <div className={`absolute -top-2 -right-2 w-8 h-8 rounded-full ${config.color} text-white flex items-center justify-center text-sm font-bold border-4 border-white shadow-md`}>
                  {rank}
                </div>
              </div>
              <div className="text-center">
                <h3 className="font-bold text-gray-900 truncate max-w-[120px]">{entry.username}</h3>
                <p className="text-sm font-mono font-bold text-gray-400">{entry.score}/{entry.total}</p>
              </div>
              <div className={`${config.color} ${config.height} w-full rounded-t-3xl shadow-lg flex items-end justify-center pb-4`}>
                <span className="text-white/40 font-black text-4xl">{rank}</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* List for the rest */}
      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-xl shadow-black/5 overflow-hidden">
        <div className="grid grid-cols-12 px-8 py-6 bg-gray-50 border-b border-gray-100 font-bold text-xs uppercase tracking-widest text-gray-400">
          <div className="col-span-2">Rank</div>
          <div className="col-span-4">Candidate</div>
          <div className="col-span-3 text-center">Score</div>
          <div className="col-span-3 text-right">Date</div>
        </div>
        
        <div className="divide-y divide-gray-50">
          {entries.length > 0 ? (
            entries.map((entry, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`grid grid-cols-12 px-8 py-6 transition-colors group cursor-default ${
                  entry.username === user?.username ? 'bg-black text-white' : 'hover:bg-gray-50'
                }`}
              >
                <div className="col-span-2 flex items-center">
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-sm ${
                    entry.username === user?.username ? 'bg-white text-black' : (index < 3 ? 'bg-black text-white' : 'bg-gray-100 text-gray-500')
                  }`}>
                    {index + 1}
                  </span>
                </div>
                <div className="col-span-4 flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    entry.username === user?.username ? 'bg-white/10 text-white' : 'bg-gray-50 text-gray-300'
                  }`}>
                    <User size={20} />
                  </div>
                  <div>
                    <h4 className={`font-bold ${entry.username === user?.username ? 'text-white' : 'text-gray-900 group-hover:text-black'}`}>
                      {entry.username} {entry.username === user?.username && "(You)"}
                    </h4>
                    <p className={`text-xs font-medium ${entry.username === user?.username ? 'text-white/60' : 'text-gray-400'}`}>
                      {entry.quizTitle}
                    </p>
                  </div>
                </div>
                <div className="col-span-3 flex items-center justify-center">
                  <div className={`px-4 py-2 rounded-full flex items-center gap-2 transition-all ${
                    entry.username === user?.username ? 'bg-white/20 text-white' : 'bg-gray-50 group-hover:bg-black group-hover:text-white'
                  }`}>
                    <Star size={14} className={index < 3 && entry.username !== user?.username ? 'text-amber-500 fill-amber-500' : ''} />
                    <span className="font-bold">{entry.score}/{entry.total}</span>
                  </div>
                </div>
                <div className={`col-span-3 flex items-center justify-end text-sm font-medium gap-2 ${
                  entry.username === user?.username ? 'text-white/60' : 'text-gray-400'
                }`}>
                  <Calendar size={14} />
                  {new Date(entry.completedAt).toLocaleDateString()}
                </div>
              </motion.div>
            ))
          ) : (
            <div className="py-20 text-center text-gray-400 italic">
              No entries in the hall of fame yet. Be the first!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
