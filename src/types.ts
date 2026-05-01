export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  duration: number;
  questions: Question[];
}

export interface User {
  id: string;
  username: string;
  isAdmin: boolean;
}

export interface Attempt {
  id: string;
  userId: string;
  quizId: string;
  score: number;
  totalQuestions: number;
  completedAt: string;
}

export interface LeaderboardEntry {
  username: string;
  score: number;
  total: number;
  quizTitle: string;
  completedAt: string;
}
