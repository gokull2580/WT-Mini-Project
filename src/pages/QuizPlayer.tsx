import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { Quiz } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Clock, ChevronRight, ChevronLeft, Send, AlertCircle } from "lucide-react";

const QuizPlayer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    api.get(`/quizzes/${id}`).then((data) => {
      setQuiz(data);
      setTimeLeft(data.duration);
    }).catch(() => {
      navigate("/");
    });
  }, [id, navigate]);

  useEffect(() => {
    if (timeLeft > 0 && quiz && !isSubmitting) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timeLeft, quiz, isSubmitting]);

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const result = await api.post("/attempts", { quizId: id, answers });
      navigate(`/result/${result.id}`);
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
    }
  };

  if (!quiz) return <div className="h-96 flex items-center justify-center">Loading quiz...</div>;

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-gray-900">{quiz.title}</h2>
          <p className="text-sm font-medium text-gray-400 uppercase tracking-widest mt-1">
            Question {currentQuestionIndex + 1} of {quiz.questions.length}
          </p>
        </div>
        <div className={`flex items-center gap-3 px-6 py-3 rounded-2xl border-2 transition-colors duration-500 ${timeLeft < 60 ? 'bg-red-50 border-red-100 text-red-600' : 'bg-gray-50 border-gray-100 text-gray-900'}`}>
          <Clock size={20} className={timeLeft < 60 ? 'animate-pulse' : ''} />
          <span className="font-mono text-2xl font-bold">{formatTime(timeLeft)}</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden border border-gray-200">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className="h-full bg-black"
        />
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestionIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="bg-white rounded-3xl p-8 md:p-12 shadow-xl shadow-black/5 border border-gray-100 min-h-[400px] flex flex-col"
        >
          <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-10 leading-tight">
            {currentQuestion.text}
          </h3>

          <div className="grid grid-cols-1 gap-4 flex-grow">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => setAnswers({ ...answers, [currentQuestion.id]: index })}
                className={`flex items-center group p-5 rounded-2xl border-2 text-left transition-all duration-300 ${
                  answers[currentQuestion.id] === index
                    ? "border-black bg-black text-white"
                    : "border-gray-50 bg-gray-50 hover:border-gray-200 hover:bg-gray-100 text-gray-700"
                }`}
              >
                <span className={`w-8 h-8 flex items-center justify-center rounded-lg mr-4 font-bold ${
                  answers[currentQuestion.id] === index ? "bg-white text-black" : "bg-white text-gray-400 group-hover:text-black"
                }`}>
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="text-lg font-medium">{option}</span>
              </button>
            ))}
          </div>

          <div className="flex justify-between items-center mt-12 pt-8 border-t border-gray-50">
            <button
              onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
              disabled={currentQuestionIndex === 0}
              className="flex items-center gap-2 font-bold px-4 py-2 hover:bg-gray-50 rounded-xl transition-all disabled:opacity-0"
            >
              <ChevronLeft size={20} /> Previous
            </button>

            {currentQuestionIndex === quiz.questions.length - 1 ? (
              <button
                onClick={() => setShowConfirm(true)}
                className="flex items-center gap-2 bg-black text-white px-8 py-4 rounded-2xl font-bold hover:shadow-lg hover:bg-gray-900 transition-all"
              >
                Submit Quiz <Send size={18} />
              </button>
            ) : (
              <button
                onClick={() => setCurrentQuestionIndex(currentQuestionIndex + 1)}
                className="flex items-center gap-2 bg-black text-white px-8 py-4 rounded-2xl font-bold hover:shadow-lg hover:bg-gray-900 transition-all"
              >
                Next Question <ChevronRight size={18} />
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirm && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl text-center"
            >
              <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle size={32} />
              </div>
              <h4 className="text-2xl font-bold text-gray-900 mb-2">Finish Quiz?</h4>
              <p className="text-gray-500 mb-8">
                You've answered {Object.keys(answers).length} out of {quiz.questions.length} questions.
                Are you ready to see your score?
              </p>
              <div className="flex gap-4">
                <button 
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 px-6 py-4 rounded-2xl border-2 border-gray-100 font-bold text-gray-500 hover:bg-gray-50 transition-all"
                >
                  Keep Reviewing
                </button>
                <button 
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="flex-1 bg-black text-white px-6 py-4 rounded-2xl font-bold hover:shadow-lg transition-all disabled:opacity-50"
                >
                  {isSubmitting ? "Submitting..." : "Yes, Submit"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default QuizPlayer;
