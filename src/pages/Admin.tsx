import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import { Quiz, Question } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Trash2, Edit3, Save, X, PlusCircle, CheckCircle2, AlertCircle, Layout, Clock, FileText } from "lucide-react";

const Admin = () => {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [editingQuiz, setEditingQuiz] = useState<Partial<Quiz> | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const data = await api.get("/quizzes");
      setQuizzes(data);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveQuiz = async () => {
    if (!editingQuiz) return;
    try {
      if (editingQuiz.id) {
        await api.put(`/quizzes/${editingQuiz.id}`, editingQuiz);
        setMessage("Quiz updated successfully");
      } else {
        await api.post("/quizzes", editingQuiz);
        setMessage("Quiz created successfully");
      }
      setEditingQuiz(null);
      fetchQuizzes();
      setTimeout(() => setMessage(""), 3000);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteQuiz = async (id: string) => {
    if (!confirm("Are you sure you want to delete this quiz?")) return;
    try {
      await api.delete(`/quizzes/${id}`);
      fetchQuizzes();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleResetSystem = async () => {
    if (!confirm("CRITICAL: This will delete all user data, attempts, and restore default quizzes. Proceed?")) return;
    try {
      const result = await api.post("/admin/reset", {});
      setMessage(result.message);
      fetchQuizzes();
      setTimeout(() => setMessage(""), 3000);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const addQuestion = () => {
    const newQuestion: Question = {
      id: Math.random().toString(36).substr(2, 9),
      text: "",
      options: ["", "", "", ""],
      correctAnswer: 0
    };
    setEditingQuiz({
      ...editingQuiz,
      questions: [...(editingQuiz?.questions || []), newQuestion]
    });
  };

  const removeQuestion = (index: number) => {
    const updatedQuestions = [...(editingQuiz?.questions || [])];
    updatedQuestions.splice(index, 1);
    setEditingQuiz({ ...editingQuiz, questions: updatedQuestions });
  };

  if (loading) return <div className="h-96 flex items-center justify-center font-mono uppercase tracking-widest text-xs">Authenticating Admin...</div>;

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Admin Terminal</h1>
          <p className="text-gray-500 mt-2">Manage quizzes, refine questions, and set time limits.</p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => setEditingQuiz({ title: "", description: "", duration: 300, questions: [] })}
            className="flex items-center gap-2 bg-black text-white px-8 py-4 rounded-2xl font-bold hover:shadow-xl transition-all"
          >
            <Plus size={20} /> Create New Quiz
          </button>
        </div>
      </header>

      {message && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-green-50 border border-green-100 text-green-700 p-4 rounded-2xl flex items-center gap-3 font-bold"
        >
          <CheckCircle2 size={20} /> {message}
        </motion.div>
      )}

      <div className="grid grid-cols-1 gap-6">
        {quizzes.map((quiz) => (
          <motion.div
            key={quiz.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-3xl p-8 border border-gray-100 shadow-xl shadow-black/5 flex flex-col md:flex-row md:items-center justify-between gap-8 group"
          >
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-black group-hover:text-white transition-all duration-500">
                <FileText size={32} />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">{quiz.title}</h3>
                <div className="flex items-center gap-4 mt-1 text-sm text-gray-400 font-bold uppercase tracking-widest">
                  <span className="flex items-center gap-1.5"><Clock size={14} /> {quiz.duration}s</span>
                  <span className="w-1 h-1 bg-gray-200 rounded-full"></span>
                  <span>{quiz.questions.length} Questions</span>
                </div>
              </div>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => setEditingQuiz(quiz)}
                className="flex items-center gap-2 px-6 py-3 rounded-xl border-2 border-gray-100 font-bold text-gray-600 hover:bg-gray-50 hover:border-black hover:text-black transition-all"
              >
                <Edit3 size={18} /> Edit
              </button>
              <button
                onClick={() => handleDeleteQuiz(quiz.id)}
                className="p-3 rounded-xl border-2 border-gray-100 text-gray-400 hover:border-red-500 hover:text-red-500 hover:bg-red-50 transition-all"
              >
                <Trash2 size={20} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {editingQuiz && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-6 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[2.5rem] w-full max-w-4xl shadow-2xl relative my-auto"
            >
              <div className="p-8 md:p-12 border-b border-gray-50 flex sticky top-0 bg-white/80 backdrop-blur-md rounded-t-[2.5rem] z-10 justify-between items-center">
                <h2 className="text-3xl font-black text-gray-900 tracking-tight">
                  {editingQuiz.id ? "Edit Challenge" : "Construct Challenge"}
                </h2>
                <button onClick={() => setEditingQuiz(null)} className="p-3 bg-gray-50 hover:bg-gray-100 rounded-2xl text-gray-400 hover:text-black transition-all">
                  <X size={24} />
                </button>
              </div>

              <div className="p-8 md:p-12 space-y-10 max-h-[70vh] overflow-y-auto">
                {/* Meta Settings */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-400 uppercase tracking-widest ml-1">Quiz Title</label>
                    <input
                      type="text"
                      value={editingQuiz.title}
                      onChange={(e) => setEditingQuiz({ ...editingQuiz, title: e.target.value })}
                      className="w-full px-6 py-4 bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-black/5 focus:border-black rounded-2xl transition-all outline-none font-bold text-lg"
                      placeholder="e.g. Master React Props"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-400 uppercase tracking-widest ml-1">Duration (Seconds)</label>
                    <div className="relative">
                      <Clock className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                      <input
                        type="number"
                        value={editingQuiz.duration}
                        onChange={(e) => setEditingQuiz({ ...editingQuiz, duration: parseInt(e.target.value) })}
                        className="w-full pl-14 pr-6 py-4 bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-black/5 focus:border-black rounded-2xl transition-all outline-none font-bold text-lg"
                      />
                    </div>
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-sm font-bold text-gray-400 uppercase tracking-widest ml-1">Short Description</label>
                    <textarea
                      value={editingQuiz.description}
                      onChange={(e) => setEditingQuiz({ ...editingQuiz, description: e.target.value })}
                      className="w-full px-6 py-4 bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-black/5 focus:border-black rounded-2xl transition-all outline-none font-medium h-24 resize-none"
                      placeholder="Briefly describe what this quiz covers..."
                    />
                  </div>
                </div>

                {/* Questions List */}
                <div className="space-y-6 pt-10">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold flex items-center gap-3">
                      <Layout size={24} className="text-gray-400" />
                      Question Sequence
                    </h3>
                    <button
                      onClick={addQuestion}
                      className="flex items-center gap-2 text-sm font-bold text-black hover:bg-gray-50 px-4 py-2 rounded-xl transition-all"
                    >
                      <PlusCircle size={18} /> Add Step
                    </button>
                  </div>

                  <div className="space-y-6">
                    {editingQuiz.questions?.map((q, qIndex) => (
                      <div key={q.id} className="p-8 bg-gray-50 rounded-3xl border border-gray-100 space-y-6 relative group/q">
                        <div className="flex justify-between items-start">
                          <span className="w-10 h-10 bg-black text-white rounded-xl flex items-center justify-center font-bold text-sm">
                            {(qIndex + 1).toString().padStart(2, '0')}
                          </span>
                          <button onClick={() => removeQuestion(qIndex)} className="text-gray-300 hover:text-red-500 transition-colors p-2">
                            <Trash2 size={20} />
                          </button>
                        </div>

                        <input
                          type="text"
                          value={q.text}
                          onChange={(e) => {
                            const qs = [...(editingQuiz.questions || [])];
                            qs[qIndex].text = e.target.value;
                            setEditingQuiz({ ...editingQuiz, questions: qs });
                          }}
                          className="w-full bg-transparent border-b-2 border-gray-200 focus:border-black py-2 outline-none font-bold text-xl transition-all"
                          placeholder="What is the question?"
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                          {q.options.map((opt, oIndex) => (
                            <div key={oIndex} className="relative group/opt">
                              <input
                                type="text"
                                value={opt}
                                onChange={(e) => {
                                  const qs = [...(editingQuiz.questions || [])];
                                  qs[qIndex].options[oIndex] = e.target.value;
                                  setEditingQuiz({ ...editingQuiz, questions: qs });
                                }}
                                className={`w-full pl-12 pr-4 py-3 bg-white border-2 rounded-xl outline-none font-bold transition-all ${
                                  q.correctAnswer === oIndex ? 'border-green-500 shadow-md shadow-green-100' : 'border-transparent focus:border-gray-300'
                                }`}
                                placeholder={`Option ${String.fromCharCode(65 + oIndex)}`}
                              />
                              <button
                                onClick={() => {
                                  const qs = [...(editingQuiz.questions || [])];
                                  qs[qIndex].correctAnswer = oIndex;
                                  setEditingQuiz({ ...editingQuiz, questions: qs });
                                }}
                                className={`absolute left-4 top-1/2 -translate-y-1/2 p-1 rounded-md transition-colors ${
                                  q.correctAnswer === oIndex ? 'text-green-500' : 'text-gray-200 hover:text-gray-400'
                                }`}
                              >
                                <CheckCircle2 size={20} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                    
                    {(!editingQuiz.questions || editingQuiz.questions.length === 0) && (
                      <div className="py-12 text-center border-2 border-dashed border-gray-200 rounded-3xl">
                        <AlertCircle size={32} className="mx-auto text-gray-200 mb-4" />
                        <p className="text-gray-400 font-bold">No questions added yet. Every challenge needs starting steps.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-8 md:p-12 bg-gray-50/50 rounded-b-[2.5rem] border-t border-gray-50 flex justify-end gap-4">
                <button
                  onClick={() => setEditingQuiz(null)}
                  className="px-8 py-4 rounded-2xl font-bold text-gray-500 hover:text-black transition-all"
                >
                  Discard Changes
                </button>
                <button
                  onClick={handleSaveQuiz}
                  className="bg-black text-white px-12 py-4 rounded-2xl font-bold hover:shadow-2xl hover:-translate-y-1 transition-all flex items-center gap-2"
                >
                  Persist Quiz <Save size={20} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Admin;
