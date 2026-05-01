import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import jwt from "jsonwebtoken";
import cors from "cors";

const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "quiz-master-secret-key-123";
const DATA_FILE = path.join(process.cwd(), "db.json");

// --- Data Models ---

interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number; // Index of correct option
}

interface Quiz {
  id: string;
  title: string;
  description: string;
  duration: number; // in seconds
  questions: Question[];
}

interface Attempt {
  id: string;
  userId: string;
  quizId: string;
  score: number;
  totalQuestions: number;
  completedAt: string;
}

interface User {
  id: string;
  username: string;
  password: string; // Plain text for this demo, would use bcrypt in production
  isAdmin: boolean;
}

interface DataStore {
  users: User[];
  quizzes: Quiz[];
  attempts: Attempt[];
  settings: {
    defaultDuration: number;
    allowRegistration: boolean;
  };
}

// --- DB Persistence ---

function loadData(): DataStore {
  if (fs.existsSync(DATA_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
    } catch (e) {
      console.error("Error loading data:", e);
    }
  }
  
  // Initial seed data
  const initialData: DataStore = {
    users: [
      { id: "admin-1", username: "admin", password: "adminpassword", isAdmin: true }
    ],
    quizzes: [
      {
        id: "tice-web-basics",
        title: "HTML & CSS Fundamentals",
        description: "Master the building blocks of the web. Essential for web certification.",
        duration: 900,
        questions: [
          { id: "h1", text: "What does HTML stand for?", options: ["Hyper Text Markup Language", "Hyperlinks and Text Markup Language", "Home Tool Markup Language", "Hyper Tool Markup Language"], correctAnswer: 0 },
          { id: "h2", text: "Which attribute is used to specify an alternate text for an image?", options: ["title", "src", "alt", "longdesc"], correctAnswer: 2 },
          { id: "h3", text: "What is the correct HTML for adding a background color?", options: ["<body bg='yellow'>", "<background>yellow</background>", "<body style='background-color:yellow;'>", "<body color='yellow'>"], correctAnswer: 2 },
          { id: "h4", text: "Which HTML element is used for the largest heading?", options: ["<heading>", "<h1>", "<h6>", "<head>"], correctAnswer: 1 },
          { id: "h5", text: "What is the correct HTML for creating a hyperlink?", options: ["<a url='http://google.com'>Google</a>", "<a>http://google.com</a>", "<a href='http://google.com'>Google</a>", "<link>http://google.com</link>"], correctAnswer: 2 },
          { id: "h6", text: "Which character is used to indicate an end tag?", options: ["*", "<", "/", "^"], correctAnswer: 2 },
          { id: "h7", text: "How can you make a numbered list?", options: ["<ul>", "<list>", "<ol>", "<dl>"], correctAnswer: 2 },
          { id: "h8", text: "What is the correct HTML for making a checkbox?", options: ["<check>", "<input type='check'>", "<checkbox>", "<input type='checkbox'>"], correctAnswer: 3 },
          { id: "h9", text: "Which HTML element is used to define important text?", options: ["<important>", "<i>", "<strong>", "<b>"], correctAnswer: 2 },
          { id: "h10", text: "What is the correct HTML for inserting a line break?", options: ["<break>", "<lb>", "<br>", "<next>"], correctAnswer: 2 },
          { id: "c1", text: "What does CSS stand for?", options: ["Colorful Style Sheets", "Cascading Style Sheets", "Creative Style Sheets", "Computer Style Sheets"], correctAnswer: 1 },
          { id: "c2", text: "Where in an HTML document is the correct place to refer to an external style sheet?", options: ["In the <body> section", "At the end of the document", "In the <head> section", "In the <footer> section"], correctAnswer: 2 },
          { id: "c3", text: "Which HTML tag is used to define an internal style sheet?", options: ["<css>", "<script>", "<style>", "<design>"], correctAnswer: 2 },
          { id: "c4", text: "Which HTML attribute is used to define inline styles?", options: ["class", "font", "styles", "style"], correctAnswer: 3 },
          { id: "c5", text: "Which CSS property is used to change the text color of an element?", options: ["fgcolor", "text-color", "color", "font-color"], correctAnswer: 2 },
          { id: "c6", text: "Which CSS property is used to change the background color?", options: ["color", "bgcolor", "background-color", "background"], correctAnswer: 2 },
          { id: "c7", text: "How do you select an element with id 'demo'?", options: ["#demo", ".demo", "demo", "*demo"], correctAnswer: 0 },
          { id: "c8", text: "How do you select elements with class name 'test'?", options: ["test", ".test", "#test", "*test"], correctAnswer: 1 },
          { id: "c9", text: "How do you display hyperlinks without an underline?", options: ["a {text-decoration:none;}", "a {underline:none;}", "a {decoration:no-underline;}", "a {text-style:none;}"], correctAnswer: 0 },
          { id: "c10", text: "Which property is used to change the font of an element?", options: ["font-style", "font-weight", "font-family", "font-type"], correctAnswer: 2 },
          { id: "c11", text: "Which property is used to make the text bold?", options: ["font-weight:bold;", "style:bold;", "font:bold;", "text-weight:bold;"], correctAnswer: 0 }
        ]
      },
      {
        id: "tice-js-core",
        title: "JavaScript Essentials",
        description: "Core logic, event loop, and ES6+ syntax for modern developers.",
        duration: 1200,
        questions: [
          { id: "j1", text: "How do you create a function in JavaScript?", options: ["function = myFunction()", "function myFunction()", "function:myFunction()", "new function()"], correctAnswer: 1 },
          { id: "j2", text: "How do you call a function named 'myFunction'?", options: ["call myFunction()", "call function myFunction()", "myFunction()", "Hey JS, run this"], correctAnswer: 2 },
          { id: "j3", text: "How does a FOR loop start?", options: ["for (i <= 5; i++)", "for i = 1 to 5", "for (i = 0; i <= 5; i++)", "for (i = 0; i <= 5)"], correctAnswer: 2 },
          { id: "j4", text: "Which event occurs when the user clicks on an HTML element?", options: ["onchange", "onmouseclick", "onclick", "onmouseover"], correctAnswer: 2 },
          { id: "j5", text: "How do you declare a variable that cannot be reassigned?", options: ["var", "let", "const", "fixed"], correctAnswer: 2 },
          { id: "j6", text: "What is the result of '2' + 2?", options: ["4", "22", "NaN", "undefined"], correctAnswer: 1 },
          { id: "j7", text: "Which method converts a JSON string into a JavaScript object?", options: ["JSON.stringify()", "JSON.parse()", "JSON.convert()", "JSON.objectify()"], correctAnswer: 1 },
          { id: "j8", text: "Which operator is used to assign a value to a variable?", options: ["*", "-", "=", "x"], correctAnswer: 2 },
          { id: "j9", text: "What will the following code return: Boolean(10 > 9)?", options: ["false", "true", "NaN", "undefined"], correctAnswer: 1 },
          { id: "j10", text: "How can you add a comment in JavaScript?", options: ["'This is a comment", "<!--This is a comment-->", "//This is a comment", "/*This is a comment"], correctAnswer: 2 },
          { id: "j11", text: "Which built-in method adds one or more elements to the end of an array?", options: ["last()", "put()", "push()", "add()"], correctAnswer: 2 },
          { id: "j12", text: "What is the correct way to write a JavaScript array?", options: ["var colors = (1:'red', 2:'blue')", "var colors = ['red', 'blue']", "var colors = 'red', 'blue'", "var colors = 1 = ('red'), 2 = ('blue')"], correctAnswer: 1 },
          { id: "j13", text: "How do you round the number 7.25 to the nearest integer?", options: ["Math.rnd(7.25)", "rnd(7.25)", "Math.round(7.25)", "round(7.25)"], correctAnswer: 2 },
          { id: "j14", text: "How do you find the number with the highest value of x and y?", options: ["Math.ceil(x, y)", "Math.max(x, y)", "top(x, y)", "ceil(x, y)"], correctAnswer: 1 },
          { id: "j15", text: "Which JavaScript operator is used to determine the type of a variable?", options: ["type", "typeof", "isType", "varType"], correctAnswer: 1 }
        ]
      },
      {
        id: "tice-react-pro",
        title: "React.js & Modern UI",
        description: "Component patterns, hooks, and performance optimization.",
        duration: 1500,
        questions: [
          { id: "r1", text: "What is the correct way to update state in React?", options: ["this.state.count = 1", "setState({count: 1})", "updateState(1)", "this.count = 1"], correctAnswer: 1 },
          { id: "r2", text: "What are 'props' in React?", options: ["Private state", "Properties passed to components", "Internal functions", "HTML attributes"], correctAnswer: 1 },
          { id: "r3", text: "Which hook is used to cache the result of a calculation?", options: ["useEffect", "useCallback", "useMemo", "useRef"], correctAnswer: 2 },
          { id: "r4", text: "What is a 'Higher-Order Component' (HOC)?", options: ["A component that renders more than one child", "A function that takes a component and returns a new one", "A component with a high z-index", "A server-side component"], correctAnswer: 1 },
          { id: "r5", text: "What is the Virtual DOM?", options: ["A direct copy of the HTML", "A lightweight representation of the real DOM", "A browser extension", "A cloud-based DOM service"], correctAnswer: 1 },
          { id: "r6", text: "Which lifecycle method is triggered after a component is rendered for the first time in class components?", options: ["componentDidUpdate", "componentWillMount", "componentDidMount", "render"], correctAnswer: 2 },
          { id: "r7", text: "How do you prevent a component from re-rendering in functional components?", options: ["useMemo", "useCallback", "React.memo", "shouldComponentUpdate"], correctAnswer: 2 },
          { id: "r8", text: "What is the default port used by Vite development server?", options: ["3000", "5173", "8080", "4200"], correctAnswer: 1 },
          { id: "r9", text: "Which hook is used for direct manipulation of the DOM?", options: ["useState", "useRef", "useEffect", "useMemo"], correctAnswer: 1 },
          { id: "r10", text: "In JSX, how do you specify a CSS class?", options: ["class", "className", "styleClass", "cssClass"], correctAnswer: 1 },
          { id: "r11", text: "What is the purpose of 'keys' in React lists?", options: ["To style elements", "To help React identify which items have changed", "To map data to database", "To uniquely identify users"], correctAnswer: 1 },
          { id: "r12", text: "Which hook is used to handle side effects?", options: ["useState", "useContext", "useEffect", "useReducer"], correctAnswer: 2 },
          { id: "r13", text: "How many elements can a React component return?", options: ["Only one", "Infinite", "As many as you want inside a fragment or wrapper", "Two"], correctAnswer: 2 },
          { id: "r14", text: "What is Redux used for?", options: ["CSS Styling", "Global State Management", "Database Storage", "Routing"], correctAnswer: 1 },
          { id: "r15", text: "What represents a single-page application in React?", options: ["Fragment", "Component", "Router", "App"], correctAnswer: 1 }
        ]
      }
    ],
    attempts: [],
    settings: {
      defaultDuration: 300,
      allowRegistration: true
    }
  };
  saveData(initialData);
  return initialData;
}

function saveData(data: DataStore) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

let db = loadData();

interface AuthRequest extends express.Request {
  user?: { userId: string; isAdmin: boolean };
}

// --- Auth Middleware ---

function authenticate(req: AuthRequest, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "No token provided" });

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; isAdmin: boolean };
    req.user = decoded;
    next();
  } catch (e) {
    res.status(401).json({ message: "Invalid token" });
  }
}

function adminOnly(req: AuthRequest, res: express.Response, next: express.NextFunction) {
  authenticate(req, res, () => {
    if (req.user?.isAdmin) {
      next();
    } else {
      res.status(403).json({ message: "Admin access required" });
    }
  });
}

// --- Server Setup ---

async function startServer() {
  const app = express();
  app.use(express.json());
  app.use(cors());

  // --- API Routes ---

  // Auth
  app.post("/api/auth/register", (req, res) => {
    const { username, password } = req.body;
    if (db.users.find(u => u.username === username)) {
      return res.status(400).json({ message: "Username already exists" });
    }
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      username,
      password,
      isAdmin: false
    };
    db.users.push(newUser);
    saveData(db);
    res.json({ message: "Registration successful! Please log in with your credentials." });
  });

  app.post("/api/auth/login", (req, res) => {
    const { username, password } = req.body;
    const user = db.users.find(u => u.username === username && u.password === password);
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const token = jwt.sign({ userId: user.id, isAdmin: user.isAdmin }, JWT_SECRET);
    res.json({ token, user: { id: user.id, username: user.username, isAdmin: user.isAdmin } });
  });

  app.post("/api/auth/reset-password", (req, res) => {
    const { username, newPassword } = req.body;
    const user = db.users.find(u => u.username === username);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    user.password = newPassword;
    saveData(db);
    res.json({ message: "Password updated successfully" });
  });

  app.put("/api/auth/profile", authenticate as express.RequestHandler, (req: AuthRequest, res) => {
    const { newPassword } = req.body;
    const user = db.users.find(u => u.id === req.user!.userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (newPassword) user.password = newPassword;
    saveData(db);
    res.json({ message: "Profile updated successfully" });
  });

  // Quizzes
  app.get("/api/quizzes", (req, res) => {
    res.json(db.quizzes);
  });

  app.get("/api/quizzes/:id", (req, res) => {
    const quiz = db.quizzes.find(q => q.id === req.params.id);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });
    res.json(quiz);
  });

  app.post("/api/quizzes", adminOnly as express.RequestHandler, (req: AuthRequest, res) => {
    const quiz = { ...req.body, id: Math.random().toString(36).substr(2, 9) };
    db.quizzes.push(quiz);
    saveData(db);
    res.json(quiz);
  });

  app.put("/api/quizzes/:id", adminOnly as express.RequestHandler, (req: AuthRequest, res) => {
    const index = db.quizzes.findIndex(q => q.id === req.params.id);
    if (index === -1) return res.status(404).json({ message: "Quiz not found" });
    db.quizzes[index] = { ...req.body, id: req.params.id };
    saveData(db);
    res.json(db.quizzes[index]);
  });

  app.delete("/api/quizzes/:id", adminOnly as express.RequestHandler, (req: AuthRequest, res) => {
    db.quizzes = db.quizzes.filter(q => q.id !== req.params.id);
    saveData(db);
    res.json({ message: "Quiz deleted" });
  });

  // Attempts
  app.get("/api/my-attempts", authenticate as express.RequestHandler, (req: AuthRequest, res) => {
    const userAttempts = db.attempts
      .filter(a => a.userId === req.user!.userId)
      .map(a => {
        const quiz = db.quizzes.find(q => q.id === a.quizId);
        return {
          ...a,
          quizTitle: quiz?.title || "Unknown Quiz"
        };
      })
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
    res.json(userAttempts);
  });

  app.post("/api/attempts", authenticate as express.RequestHandler, (req: AuthRequest, res) => {
    const { quizId, answers } = req.body;
    const quiz = db.quizzes.find(q => q.id === quizId);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });

    let score = 0;
    quiz.questions.forEach((q, index) => {
      if (answers[q.id] === q.correctAnswer) {
        score++;
      }
    });

    const attempt: Attempt = {
      id: Math.random().toString(36).substr(2, 9),
      userId: req.user!.userId,
      quizId,
      score,
      totalQuestions: quiz.questions.length,
      completedAt: new Date().toISOString()
    };
    db.attempts.push(attempt);
    saveData(db);
    res.json(attempt);
  });

  // Leaderboard
  app.get("/api/leaderboard", (req, res) => {
    const leaderboard = db.attempts.map(a => {
      const user = db.users.find(u => u.id === a.userId);
      const quiz = db.quizzes.find(q => q.id === a.quizId);
      return {
        username: user?.username || "Unknown",
        score: a.score,
        total: a.totalQuestions,
        quizTitle: quiz?.title || "Unknown",
        completedAt: a.completedAt
      };
    }).sort((a, b) => b.score - a.score);
    res.json(leaderboard);
  });

  // Settings
  app.get("/api/settings", (req, res) => {
    res.json(db.settings);
  });

  app.put("/api/settings", adminOnly as express.RequestHandler, (req, res) => {
    db.settings = { ...db.settings, ...req.body };
    saveData(db);
    res.json(db.settings);
  });

  app.post("/api/admin/reset", adminOnly as express.RequestHandler, (req, res) => {
    const initialData: DataStore = {
      users: [
        { id: "admin-1", username: "admin", password: "adminpassword", isAdmin: true }
      ],
      quizzes: [
        {
          id: "tice-web-basics",
          title: "HTML & CSS Fundamentals",
          description: "Master the building blocks of the web. Essential for web certification.",
          duration: 900,
          questions: [
            { id: "h1", text: "What does HTML stand for?", options: ["Hyper Text Markup Language", "Hyperlinks and Text Markup Language", "Home Tool Markup Language", "Hyper Tool Markup Language"], correctAnswer: 0 },
            { id: "h2", text: "Which attribute is used to specify an alternate text for an image?", options: ["title", "src", "alt", "longdesc"], correctAnswer: 2 },
            { id: "h3", text: "What is the correct HTML for adding a background color?", options: ["<body bg='yellow'>", "<background>yellow</background>", "<body style='background-color:yellow;'>", "<body color='yellow'>"], correctAnswer: 2 },
            { id: "h4", text: "Which HTML element is used for the largest heading?", options: ["<heading>", "<h1>", "<h6>", "<head>"], correctAnswer: 1 },
            { id: "h5", text: "What is the correct HTML for creating a hyperlink?", options: ["<a url='http://google.com'>Google</a>", "<a>http://google.com</a>", "<a href='http://google.com'>Google</a>", "<link>http://google.com</link>"], correctAnswer: 2 },
            { id: "h6", text: "Which character is used to indicate an end tag?", options: ["*", "<", "/", "^"], correctAnswer: 2 },
            { id: "h7", text: "How can you make a numbered list?", options: ["<ul>", "<list>", "<ol>", "<dl>"], correctAnswer: 2 },
            { id: "h8", text: "What is the correct HTML for making a checkbox?", options: ["<check>", "<input type='check'>", "<checkbox>", "<input type='checkbox'>"], correctAnswer: 3 },
            { id: "h9", text: "Which HTML element is used to define important text?", options: ["<important>", "<i>", "<strong>", "<b>"], correctAnswer: 2 },
            { id: "h10", text: "What is the correct HTML for inserting a line break?", options: ["<break>", "<lb>", "<br>", "<next>"], correctAnswer: 2 },
            { id: "c1", text: "What does CSS stand for?", options: ["Colorful Style Sheets", "Cascading Style Sheets", "Creative Style Sheets", "Computer Style Sheets"], correctAnswer: 1 },
            { id: "c2", text: "Where in an HTML document is the correct place to refer to an external style sheet?", options: ["In the <body> section", "At the end of the document", "In the <head> section", "In the <footer> section"], correctAnswer: 2 },
            { id: "c3", text: "Which HTML tag is used to define an internal style sheet?", options: ["<css>", "<script>", "<style>", "<design>"], correctAnswer: 2 },
            { id: "c4", text: "Which HTML attribute is used to define inline styles?", options: ["class", "font", "styles", "style"], correctAnswer: 3 },
            { id: "c5", text: "Which CSS property is used to change the text color of an element?", options: ["fgcolor", "text-color", "color", "font-color"], correctAnswer: 2 },
            { id: "c6", text: "Which CSS property is used to change the background color?", options: ["color", "bgcolor", "background-color", "background"], correctAnswer: 2 },
            { id: "c7", text: "How do you select an element with id 'demo'?", options: ["#demo", ".demo", "demo", "*demo"], correctAnswer: 0 },
            { id: "c8", text: "How do you select elements with class name 'test'?", options: ["test", ".test", "#test", "*test"], correctAnswer: 1 },
            { id: "c9", text: "How do you display hyperlinks without an underline?", options: ["a {text-decoration:none;}", "a {underline:none;}", "a {decoration:no-underline;}", "a {text-style:none;}"], correctAnswer: 0 },
            { id: "c10", text: "Which property is used to change the font of an element?", options: ["font-style", "font-weight", "font-family", "font-type"], correctAnswer: 2 },
            { id: "c11", text: "Which property is used to make the text bold?", options: ["font-weight:bold;", "style:bold;", "font:bold;", "text-weight:bold;"], correctAnswer: 0 }
          ]
        },
        {
          id: "tice-js-core",
          title: "JavaScript Essentials",
          description: "Core logic, event loop, and ES6+ syntax for modern developers.",
          duration: 1200,
          questions: [
            { id: "j1", text: "How do you create a function in JavaScript?", options: ["function = myFunction()", "function myFunction()", "function:myFunction()", "new function()"], correctAnswer: 1 },
            { id: "j2", text: "How do you call a function named 'myFunction'?", options: ["call myFunction()", "call function myFunction()", "myFunction()", "Hey JS, run this"], correctAnswer: 2 },
            { id: "j3", text: "How does a FOR loop start?", options: ["for (i <= 5; i++)", "for i = 1 to 5", "for (i = 0; i <= 5; i++)", "for (i = 0; i <= 5)"], correctAnswer: 2 },
            { id: "j4", text: "Which event occurs when the user clicks on an HTML element?", options: ["onchange", "onmouseclick", "onclick", "onmouseover"], correctAnswer: 2 },
            { id: "j5", text: "How do you declare a variable that cannot be reassigned?", options: ["var", "let", "const", "fixed"], correctAnswer: 2 },
            { id: "j6", text: "What is the result of '2' + 2?", options: ["4", "22", "NaN", "undefined"], correctAnswer: 1 },
            { id: "j7", text: "Which method converts a JSON string into a JavaScript object?", options: ["JSON.stringify()", "JSON.parse()", "JSON.convert()", "JSON.objectify()"], correctAnswer: 1 },
            { id: "j8", text: "Which operator is used to assign a value to a variable?", options: ["*", "-", "=", "x"], correctAnswer: 2 },
            { id: "j9", text: "What will the following code return: Boolean(10 > 9)?", options: ["false", "true", "NaN", "undefined"], correctAnswer: 1 },
            { id: "j10", text: "How can you add a comment in JavaScript?", options: ["'This is a comment", "<!--This is a comment-->", "//This is a comment", "/*This is a comment"], correctAnswer: 2 },
            { id: "j11", text: "Which built-in method adds one or more elements to the end of an array?", options: ["last()", "put()", "push()", "add()"], correctAnswer: 2 },
            { id: "j12", text: "What is the correct way to write a JavaScript array?", options: ["var colors = (1:'red', 2:'blue')", "var colors = ['red', 'blue']", "var colors = 'red', 'blue'", "var colors = 1 = ('red'), 2 = ('blue')"], correctAnswer: 1 },
            { id: "j13", text: "How do you round the number 7.25 to the nearest integer?", options: ["Math.rnd(7.25)", "rnd(7.25)", "Math.round(7.25)", "round(7.25)"], correctAnswer: 2 },
            { id: "j14", text: "How do you find the number with the highest value of x and y?", options: ["Math.ceil(x, y)", "Math.max(x, y)", "top(x, y)", "ceil(x, y)"], correctAnswer: 1 },
            { id: "j15", text: "Which JavaScript operator is used to determine the type of a variable?", options: ["type", "typeof", "isType", "varType"], correctAnswer: 1 }
          ]
        },
        {
          id: "tice-react-pro",
          title: "React.js & Modern UI",
          description: "Component patterns, hooks, and performance optimization.",
          duration: 1500,
          questions: [
            { id: "r1", text: "What is the correct way to update state in React?", options: ["this.state.count = 1", "setState({count: 1})", "updateState(1)", "this.count = 1"], correctAnswer: 1 },
            { id: "r2", text: "What are 'props' in React?", options: ["Private state", "Properties passed to components", "Internal functions", "HTML attributes"], correctAnswer: 1 },
            { id: "r3", text: "Which hook is used to cache the result of a calculation?", options: ["useEffect", "useCallback", "useMemo", "useRef"], correctAnswer: 2 },
            { id: "r4", text: "What is a 'Higher-Order Component' (HOC)?", options: ["A component that renders more than one child", "A function that takes a component and returns a new one", "A component with a high z-index", "A server-side component"], correctAnswer: 1 },
            { id: "r5", text: "What is the Virtual DOM?", options: ["A direct copy of the HTML", "A lightweight representation of the real DOM", "A browser extension", "A cloud-based DOM service"], correctAnswer: 1 },
            { id: "r6", text: "Which lifecycle method is triggered after a component is rendered for the first time in class components?", options: ["componentDidUpdate", "componentWillMount", "componentDidMount", "render"], correctAnswer: 2 },
            { id: "r7", text: "How do you prevent a component from re-rendering in functional components?", options: ["useMemo", "useCallback", "React.memo", "shouldComponentUpdate"], correctAnswer: 2 },
            { id: "r8", text: "What is the default port used by Vite development server?", options: ["3000", "5173", "8080", "4200"], correctAnswer: 1 },
            { id: "r9", text: "Which hook is used for direct manipulation of the DOM?", options: ["useState", "useRef", "useEffect", "useMemo"], correctAnswer: 1 },
            { id: "r10", text: "In JSX, how do you specify a CSS class?", options: ["class", "className", "styleClass", "cssClass"], correctAnswer: 1 },
            { id: "r11", text: "What is the purpose of 'keys' in React lists?", options: ["To style elements", "To help React identify which items have changed", "To map data to database", "To uniquely identify users"], correctAnswer: 1 },
            { id: "r12", text: "Which hook is used to handle side effects?", options: ["useState", "useContext", "useEffect", "useReducer"], correctAnswer: 2 },
            { id: "r13", text: "How many elements can a React component return?", options: ["Only one", "Infinite", "As many as you want inside a fragment or wrapper", "Two"], correctAnswer: 2 },
            { id: "r14", text: "What is Redux used for?", options: ["CSS Styling", "Global State Management", "Database Storage", "Routing"], correctAnswer: 1 },
            { id: "r15", text: "What represents a single-page application in React?", options: ["Fragment", "Component", "Router", "App"], correctAnswer: 1 }
          ]
        }
      ],
      attempts: [],
      settings: {
        defaultDuration: 300,
        allowRegistration: true
      }
    };
    db = initialData;
    saveData(db);
    res.json({ message: "System reset successfully." });
  });

  // --- Vite / Static Files ---

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
