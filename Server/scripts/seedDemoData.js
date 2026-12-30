// Jeu de données de démonstration réaliste pour SkillShare Hub.
// 1. Supprime les anciennes données de test (comptes *.test@skillshare.local,
//    "Seed Formation N", "... - Test") et les données de démo précédentes.
// 2. Crée formateurs, apprenants, formations, leçons, quiz, progression,
//    articles, sondage, commentaires, abonnements, notifications et événements.
// Usage : npm run seed:demo
require("dotenv").config();
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

const User = require("../models/userModel");
const Profile = require("../models/profileModel");
const Formation = require("../models/formationModel");
const Lesson = require("../models/lessonModel");
const Questionnaire = require("../models/questionnaireModel");
const Question = require("../models/question");
const Progress = require("../models/ProgressModel");
const Article = require("../models/articlesModel");
const Poll = require("../models/PollModel");
const Comment = require("../models/commentsModel");
const Follower = require("../models/FollowerModel");
const Notification = require("../models/NotificationModel");
const SavedArticle = require("../models/SavedArticleModal");
const Event = require("../models/EventModel");
const CV = require("../models/CvModel");

const PASSWORD = "Test@123";
const ADMIN_PASSWORD = "Admin@123";
const DOMAIN = "skillshare.local";

// ─────────────────────────────────────────────
// Données
// ─────────────────────────────────────────────
const avatar = (sex, n) =>
  `https://randomuser.me/api/portraits/${sex === "Woman" ? "women" : "men"}/${n}.jpg`;

const TRAINERS = {
  amira: {
    name: "Amira", lastName: "Ben Salem", sex: "Woman", picture: 44,
    specialty: "Data Scientist & Python Trainer", government: "Tunis",
    bio: "8 years turning raw data into decisions. I teach Python, data analysis and machine learning with real business datasets.",
  },
  karim: {
    name: "Karim", lastName: "Haddad", sex: "Man", picture: 32,
    specialty: "Senior Front-End Engineer", government: "Sousse",
    bio: "Front-end engineer building HR products used by thousands of employees. Passionate about JavaScript, React and clean UI code.",
  },
  sami: {
    name: "Sami", lastName: "Trabelsi", sex: "Man", picture: 46,
    specialty: "DevOps & Cloud Engineer", government: "Sfax",
    bio: "I automate everything: CI/CD pipelines, containers and databases. Former sysadmin who loves teaching good engineering habits.",
  },
  leila: {
    name: "Leila", lastName: "Mansour", sex: "Woman", picture: 68,
    specialty: "Product Designer (UI/UX)", government: "Tunis",
    bio: "Product designer focused on accessible, human-centred interfaces. I run design workshops and love a good Figma auto layout.",
  },
};

const LEARNERS = {
  yasmine: { name: "Yasmine", lastName: "Gharbi", sex: "Woman", picture: 65, specialty: "Junior Data Analyst", government: "Ariana", bio: "Learning Python and SQL to grow into a data science role." },
  mehdi: { name: "Mehdi", lastName: "Jaziri", sex: "Man", picture: 22, specialty: "Full-Stack Developer", government: "Tunis", bio: "JavaScript all day, Python on weekends." },
  nour: { name: "Nour", lastName: "Ayari", sex: "Woman", picture: 12, specialty: "HR Business Partner", government: "Ben Arous", bio: "Exploring people analytics and data-driven HR." },
  omar: { name: "Omar", lastName: "Belhaj", sex: "Man", picture: 75, specialty: "QA Engineer", government: "Nabeul", bio: "Breaking things so users don't have to." },
  sarra: { name: "Sarra", lastName: "Khelifi", sex: "Woman", picture: 33, specialty: "Front-End Developer", government: "Sousse", bio: "React, accessibility and good typography." },
  youssef: { name: "Youssef", lastName: "Chaabane", sex: "Man", picture: 15, specialty: "Software Engineering Student", government: "Monastir", bio: "Final-year student preparing my end-of-studies internship." },
  ines: { name: "Ines", lastName: "Mejri", sex: "Woman", picture: 52, specialty: "Payroll Specialist", government: "Tunis", bio: "Automating payroll reports with Python, one script at a time." },
  hamza: { name: "Hamza", lastName: "Bouazizi", sex: "Man", picture: 61, specialty: "Cloud Support Engineer", government: "Sfax", bio: "Containers, Linux and coffee." },
  rania: { name: "Rania", lastName: "Dridi", sex: "Woman", picture: 90, specialty: "UX Researcher", government: "Ariana", bio: "Talking to users is my favourite part of the job." },
};

const ADMIN = {
  email: "admin@soprastaff.com", name: "Rim", lastName: "Ferchichi", sex: "Woman", picture: 26,
  specialty: "Learning & Development Manager", government: "Tunis",
  bio: "I run the learning programme and keep the catalogue up to date.",
};

const yt = (id, start = 0) =>
  `https://www.youtube.com/embed/${id}${start ? `?start=${start}` : ""}`;

// Leçon : [titre, description, durée (heures), url]
// Quiz : [question, options, bonne réponse]
const COURSES = [
  {
    slug: "python-for-beginners", trainer: "amira", category: "Programming", status: "ongoing",
    maxSeats: 40, daysAgo: 60, rating: 4.8,
    title: "Python for Beginners",
    description: "Start coding from zero: variables, conditions, loops and functions, then build small scripts that automate everyday tasks.",
    learners: ["yasmine", "mehdi", "nour", "omar", "ines", "youssef", "hamza"],
    lessons: [
      ["Installing Python and writing your first script", "Set up Python and VS Code, run your first program and understand how the interpreter works.", 1.5, yt("kqtD5dpn9C8")],
      ["Variables, types and user input", "Store data in variables, work with strings and numbers, and read input from the user.", 2, yt("rfscVS0vtbw", 1500)],
      ["Conditions and loops", "Make decisions with if/elif/else and repeat work with for and while loops.", 2.5, yt("rfscVS0vtbw", 6000)],
      ["Functions and modules", "Write reusable functions, return values and organise code into modules.", 2, yt("rfscVS0vtbw", 9000)],
    ],
    quiz: [
      ["Which keyword defines a function in Python?", ["func", "def", "function", "lambda"], "def"],
      ["What does len([1, 2, 3]) return?", ["2", "3", "4", "An error"], "3"],
      ["Which of these types is immutable?", ["list", "dict", "tuple", "set"], "tuple"],
      ["How do you write a single-line comment in Python?", ["//", "#", "--", "/* */"], "#"],
      ["What is the output of print(2 ** 3)?", ["6", "8", "9", "5"], "8"],
    ],
  },
  {
    slug: "algorithms-data-structures", trainer: "amira", category: "Programming", status: "upcoming",
    maxSeats: 25, daysAgo: 5, rating: 0,
    title: "Algorithms & Data Structures",
    description: "Understand arrays, linked lists, stacks, queues, trees and Big-O notation, and learn to pick the right structure for each problem.",
    learners: ["youssef", "mehdi"],
    lessons: [
      ["Big-O notation explained", "Measure how algorithms scale and compare their time and space complexity.", 2, yt("8hly31xKli0")],
      ["Arrays and linked lists", "Compare contiguous and linked storage and their trade-offs.", 2.5, yt("8hly31xKli0", 7200)],
      ["Searching and sorting", "Linear and binary search, merge sort and quicksort step by step.", 3, yt("8hly31xKli0", 12600)],
      ["Recursion and divide & conquer", "Break problems into smaller ones and write clean recursive solutions.", 2, yt("8hly31xKli0", 18000)],
    ],
    quiz: [
      ["What is the time complexity of binary search?", ["O(n)", "O(log n)", "O(n log n)", "O(1)"], "O(log n)"],
      ["Which data structure follows the LIFO principle?", ["Queue", "Stack", "Heap", "Graph"], "Stack"],
      ["What does binary search require?", ["Sorted data", "Unique values", "A linked list", "A hash table"], "Sorted data"],
      ["What is the worst-case complexity of quicksort?", ["O(n log n)", "O(n)", "O(n²)", "O(log n)"], "O(n²)"],
      ["Every recursive function needs…", ["A loop", "A base case", "Two parameters", "A return type"], "A base case"],
    ],
  },
  {
    slug: "data-analysis-pandas", trainer: "amira", category: "Data Science", status: "ongoing",
    maxSeats: 30, daysAgo: 45, rating: 4.7,
    title: "Data Analysis with Pandas",
    description: "Clean, explore and visualise real datasets with NumPy and pandas, and turn spreadsheets into clear, data-driven insights.",
    learners: ["yasmine", "nour", "ines", "mehdi", "rania"],
    lessons: [
      ["Why data analysis with Python?", "The analyst's toolbox and the typical workflow from raw file to insight.", 1, yt("r-uOLxNrNk8")],
      ["NumPy arrays in practice", "Vectorised operations, indexing and statistics with NumPy.", 2, yt("r-uOLxNrNk8", 2400)],
      ["Cleaning data with pandas", "Handle missing values, fix types and remove duplicates in DataFrames.", 2.5, yt("r-uOLxNrNk8", 6000)],
      ["Grouping, merging and visualising", "Aggregate with groupby, join datasets and build your first charts.", 2.5, yt("r-uOLxNrNk8", 10800)],
    ],
    quiz: [
      ["What is the main two-dimensional structure in pandas?", ["Series", "DataFrame", "Array", "Matrix"], "DataFrame"],
      ["Which method shows the first rows of a DataFrame?", ["first()", "head()", "top()", "show()"], "head()"],
      ["Which method removes rows with missing values?", ["dropna()", "remove()", "clean()", "fillna()"], "dropna()"],
      ["What does df.groupby('dept')['salary'].mean() compute?", ["The total salary", "The average salary per department", "The number of departments", "The highest salary"], "The average salary per department"],
      ["Which library is pandas built on?", ["Django", "NumPy", "TensorFlow", "Flask"], "NumPy"],
    ],
  },
  {
    slug: "machine-learning-essentials", trainer: "amira", category: "Data Science", status: "ongoing",
    maxSeats: 25, daysAgo: 30, rating: 4.6,
    title: "Machine Learning Essentials",
    description: "Learn how machines learn from data: regression, classification, model evaluation and the full workflow of a real ML project.",
    learners: ["yasmine", "mehdi", "youssef"],
    lessons: [
      ["What is machine learning?", "Supervised vs unsupervised learning and where ML fits in a product.", 1.5, yt("i_LwzRVP7bg")],
      ["Preparing features and labels", "Split your data, scale features and avoid data leakage.", 2, yt("i_LwzRVP7bg", 1800)],
      ["Classification with k-NN and logistic regression", "Train your first classifiers and read their predictions.", 3, yt("i_LwzRVP7bg", 4800)],
      ["Evaluating your model", "Accuracy, precision, recall and how to spot overfitting.", 2, yt("i_LwzRVP7bg", 9000)],
    ],
    quiz: [
      ["Predicting the price of a house is a…", ["Classification task", "Regression task", "Clustering task", "Reinforcement task"], "Regression task"],
      ["What does overfitting mean?", ["The model is too simple", "The model memorises the training data and generalises poorly", "Training stopped too early", "There are too few features"], "The model memorises the training data and generalises poorly"],
      ["Which data should be used for the final evaluation?", ["The training set", "The test set", "The feature set", "The label set"], "The test set"],
      ["Which of these is an unsupervised algorithm?", ["Linear regression", "K-means clustering", "Logistic regression", "Decision tree"], "K-means clustering"],
      ["Accuracy measures…", ["The share of correct predictions", "The training speed", "The number of features", "The model size"], "The share of correct predictions"],
    ],
  },
  {
    slug: "sql-databases", trainer: "sami", category: "Databases", status: "ongoing",
    maxSeats: 35, daysAgo: 50, rating: 4.5,
    title: "SQL & Relational Databases",
    description: "Design relational schemas and write SQL queries with confidence: SELECT, JOINs, aggregations and indexes on real HR data.",
    learners: ["yasmine", "nour", "omar", "ines", "hamza", "youssef"],
    lessons: [
      ["Relational databases and tables", "Tables, rows, primary and foreign keys explained with an HR schema.", 1.5, yt("HXV3zeQKqGY")],
      ["Writing SELECT queries", "Filter, sort and limit results with WHERE, ORDER BY and LIMIT.", 2, yt("HXV3zeQKqGY", 3000)],
      ["Joining tables", "Combine employees, departments and salaries with INNER and LEFT JOINs.", 2.5, yt("HXV3zeQKqGY", 9000)],
      ["Aggregations with GROUP BY", "Count, sum and average data per group and filter groups with HAVING.", 2, yt("HXV3zeQKqGY", 12600)],
    ],
    quiz: [
      ["Which SQL command reads data from a table?", ["GET", "SELECT", "READ", "FETCH"], "SELECT"],
      ["Which clause filters rows?", ["ORDER BY", "WHERE", "GROUP BY", "LIMIT"], "WHERE"],
      ["A primary key must be…", ["Unique and not null", "A number", "Encrypted", "Shared between tables"], "Unique and not null"],
      ["Which JOIN returns only the matching rows?", ["LEFT JOIN", "INNER JOIN", "FULL JOIN", "CROSS JOIN"], "INNER JOIN"],
      ["What does COUNT(*) return?", ["The sum of a column", "The number of rows", "The largest value", "The average"], "The number of rows"],
    ],
  },
  {
    slug: "modern-javascript", trainer: "karim", category: "Web Development", status: "ongoing",
    maxSeats: 40, daysAgo: 55, rating: 4.8,
    title: "Modern JavaScript",
    description: "Master the language of the web: ES6+ syntax, arrays and objects, async/await and the DOM, with hands-on exercises.",
    learners: ["mehdi", "sarra", "omar", "youssef", "rania", "yasmine"],
    lessons: [
      ["JavaScript basics in one hour", "A fast tour of values, variables, functions and the browser console.", 1, yt("W6NZfCO5SIk")],
      ["Variables, functions and scope", "let, const, arrow functions and how scope really works.", 2, yt("PkZNo7MFNFg")],
      ["Arrays, objects and destructuring", "map, filter, reduce, spread and destructuring in practice.", 2.5, yt("PkZNo7MFNFg", 5400)],
      ["Promises and async/await", "Call APIs, handle errors and write readable asynchronous code.", 2, yt("PkZNo7MFNFg", 9900)],
    ],
    quiz: [
      ["Which keyword declares a block-scoped constant?", ["var", "let", "const", "static"], "const"],
      ["What does [1, 2, 3].map(x => x * 2) return?", ["[2, 4, 6]", "6", "[1, 2, 3, 2]", "undefined"], "[2, 4, 6]"],
      ["What is typeof null?", ["\"null\"", "\"object\"", "\"undefined\"", "\"number\""], "\"object\""],
      ["What does === compare?", ["Value only", "Value and type", "Reference only", "Length"], "Value and type"],
      ["Where can await be used?", ["In any function", "In an async function", "Only in classes", "Only in loops"], "In an async function"],
    ],
  },
  {
    slug: "html-css-responsive", trainer: "karim", category: "Web Development", status: "completed",
    maxSeats: 30, daysAgo: 120, rating: 4.6,
    title: "HTML & CSS: Responsive Websites",
    description: "Build accessible, responsive pages from scratch with semantic HTML5, Flexbox, Grid and media queries.",
    learners: ["sarra", "rania", "mehdi", "youssef", "omar", "nour", "hamza", "ines"],
    lessons: [
      ["Semantic HTML structure", "Headings, landmarks, links and forms that work for every user.", 2, yt("pQN-pnXPaVg")],
      ["Styling with CSS selectors", "Selectors, the cascade, the box model and typography.", 2, yt("mU6anWqZJcc")],
      ["Layouts with Flexbox and Grid", "Build real page layouts with modern CSS layout tools.", 3, yt("mU6anWqZJcc", 21600)],
      ["Responsive design with media queries", "Mobile-first CSS and breakpoints that adapt to any screen.", 2, yt("mU6anWqZJcc", 36000)],
    ],
    quiz: [
      ["Which tag is used for the most important heading?", ["<head>", "<h1>", "<header>", "<title>"], "<h1>"],
      ["Which property adds space inside an element's border?", ["margin", "padding", "gap", "border-spacing"], "padding"],
      ["What is the default direction of display: flex?", ["column", "row", "grid", "block"], "row"],
      ["What are media queries used for?", ["Loading fonts", "Adapting the layout to the screen size", "Adding animations", "Importing files"], "Adapting the layout to the screen size"],
      ["Which semantic element groups navigation links?", ["<div>", "<nav>", "<menu>", "<section>"], "<nav>"],
    ],
  },
  {
    slug: "react-zero-to-hero", trainer: "karim", category: "Web Development", status: "ongoing",
    maxSeats: 30, daysAgo: 25, rating: 4.9,
    title: "React from Zero to Hero",
    description: "Build modern single-page apps with React: components, props, state, hooks and routing, ending with a complete project.",
    learners: ["sarra", "mehdi", "youssef", "omar", "rania"],
    lessons: [
      ["Thinking in components", "Split a UI into components and render them with JSX.", 1.5, yt("Ke90Tje7VS0")],
      ["Props and state", "Pass data down with props and make components interactive with state.", 2, yt("bMknfKXIFA8")],
      ["Hooks: useState and useEffect", "Manage state and side effects such as API calls with hooks.", 2.5, yt("bMknfKXIFA8", 14400)],
      ["Building a complete app", "Put it all together: routing, forms and fetching data.", 3, yt("bMknfKXIFA8", 28800)],
    ],
    quiz: [
      ["Which hook manages local state?", ["useEffect", "useState", "useMemo", "useRef"], "useState"],
      ["What are props?", ["Values a child can modify", "Read-only inputs passed to a component", "Global variables", "CSS classes"], "Read-only inputs passed to a component"],
      ["What does JSX compile to?", ["HTML files", "JavaScript function calls", "CSS", "JSON"], "JavaScript function calls"],
      ["When does useEffect with an empty dependency array run?", ["On every render", "Once after the first render", "Never", "Before the render"], "Once after the first render"],
      ["Why do list items need a key prop?", ["To style them", "To identify items between renders", "To sort them", "To encrypt them"], "To identify items between renders"],
    ],
  },
  {
    slug: "typescript-in-practice", trainer: "karim", category: "Web Development", status: "upcoming",
    maxSeats: 25, daysAgo: 3, rating: 0,
    title: "TypeScript in Practice",
    description: "Add static types to your JavaScript: interfaces, generics and type narrowing to catch bugs before they reach production.",
    learners: ["sarra"],
    lessons: [
      ["Why TypeScript?", "What static typing brings to a JavaScript codebase.", 1, yt("30LWjhZzg50")],
      ["Types and interfaces", "Primitive types, object shapes, unions and optional fields.", 2, yt("30LWjhZzg50", 1800)],
      ["Generics", "Write reusable, type-safe functions and components.", 2, yt("30LWjhZzg50", 6000)],
      ["TypeScript with React", "Type props, state and events in React components.", 2.5, yt("30LWjhZzg50", 10800)],
    ],
    quiz: [
      ["What does TypeScript compile to?", ["Java", "JavaScript", "WebAssembly", "Python"], "JavaScript"],
      ["Which keyword describes the shape of an object?", ["interface", "struct", "schema", "model"], "interface"],
      ["Which type disables type checking?", ["unknown", "any", "never", "void"], "any"],
      ["What is string | number?", ["A union type", "An intersection type", "A tuple", "An enum"], "A union type"],
      ["What do generics let you do?", ["Write reusable typed code", "Run code faster", "Skip compilation", "Style components"], "Write reusable typed code"],
    ],
  },
  {
    slug: "git-github-essentials", trainer: "sami", category: "DevOps", status: "ongoing",
    maxSeats: 50, daysAgo: 70, rating: 4.7,
    title: "Git & GitHub Essentials",
    description: "Version your code like a pro: commits, branches, merges and pull requests, plus a clean team workflow on GitHub.",
    learners: ["omar", "mehdi", "sarra", "youssef", "hamza", "yasmine", "rania"],
    lessons: [
      ["Why version control?", "How Git tracks changes and why every team uses it.", 1, yt("RGOj5yH7evk")],
      ["Commits and history", "Stage, commit and explore the project history.", 1.5, yt("RGOj5yH7evk", 900)],
      ["Branching and merging", "Work on features in parallel and resolve merge conflicts.", 2, yt("RGOj5yH7evk", 2400)],
      ["Pull requests and code review", "Collaborate on GitHub with pull requests and reviews.", 1.5, yt("RGOj5yH7evk", 3600)],
    ],
    quiz: [
      ["Which command creates a branch and switches to it?", ["git branch -d", "git checkout -b", "git merge", "git init"], "git checkout -b"],
      ["Which command stages changes?", ["git add", "git push", "git commit", "git stash"], "git add"],
      ["What does git pull do?", ["Uploads your commits", "Fetches and merges remote changes", "Deletes a branch", "Creates a repository"], "Fetches and merges remote changes"],
      ["What is a pull request?", ["A request to merge changes after review", "A backup", "A Git command", "A merge conflict"], "A request to merge changes after review"],
      ["Which command shows the commit history?", ["git log", "git status", "git show-branch", "git diff"], "git log"],
    ],
  },
  {
    slug: "docker-for-developers", trainer: "sami", category: "DevOps", status: "ongoing",
    maxSeats: 30, daysAgo: 35, rating: 4.6,
    title: "Docker for Developers",
    description: "Package and run applications in containers: images, Dockerfiles, volumes, networks and multi-service apps with Docker Compose.",
    learners: ["hamza", "mehdi", "omar"],
    lessons: [
      ["Containers vs virtual machines", "What containers are and why they changed how we ship software.", 1.5, yt("fqMOX6JJhGo")],
      ["Images and Dockerfiles", "Write a Dockerfile and build lightweight images.", 2, yt("fqMOX6JJhGo", 3600)],
      ["Volumes and networking", "Persist data and connect containers together.", 2, yt("fqMOX6JJhGo", 7200)],
      ["Docker Compose for multi-container apps", "Run an API, a database and a front end with one command.", 2.5, yt("fqMOX6JJhGo", 9000)],
    ],
    quiz: [
      ["Which file describes how to build an image?", ["docker.yml", "Dockerfile", "package.json", "compose.txt"], "Dockerfile"],
      ["What is a running instance of an image called?", ["A volume", "A container", "A registry", "A layer"], "A container"],
      ["What do you use to persist data?", ["Volumes", "Tags", "Layers", "Labels"], "Volumes"],
      ["What does docker compose up do?", ["Starts every service in the compose file", "Creates a virtual machine", "Deletes containers", "Pushes images"], "Starts every service in the compose file"],
      ["What is the main public image registry?", ["Docker Hub", "npm", "PyPI", "Maven Central"], "Docker Hub"],
    ],
  },
  {
    slug: "ui-ux-figma", trainer: "leila", category: "Design", status: "ongoing",
    maxSeats: 30, daysAgo: 40, rating: 4.9,
    title: "UI & UX Design with Figma",
    description: "Go from idea to clickable prototype: user research, wireframes, design systems and high-fidelity mock-ups in Figma.",
    learners: ["rania", "sarra", "nour"],
    lessons: [
      ["Getting started with Figma", "Frames, shapes, text and the Figma interface in 24 minutes.", 1, yt("FTFaQWZBqQ8")],
      ["UX research and wireframes", "Understand users and sketch low-fidelity wireframes.", 2, yt("c9Wg6Cb_YlU")],
      ["Components and auto layout", "Build a small design system with reusable components.", 2.5, yt("jwCmIBJ8Jtc")],
      ["Prototyping and user testing", "Link screens into a prototype and test it with real users.", 2, yt("c9Wg6Cb_YlU", 3600)],
    ],
    quiz: [
      ["What is a wireframe?", ["A low-fidelity layout of a screen", "The final coded page", "A colour palette", "A logo"], "A low-fidelity layout of a screen"],
      ["Which Figma feature creates reusable elements?", ["Components", "Layers", "Frames", "Comments"], "Components"],
      ["What does auto layout do?", ["Resizes frames automatically around their content", "Exports code", "Installs plugins", "Renames layers"], "Resizes frames automatically around their content"],
      ["What is the minimum WCAG AA contrast ratio for normal text?", ["2:1", "3:1", "4.5:1", "7:1"], "4.5:1"],
      ["What is usability testing?", ["Watching real users try the product", "Checking code quality", "Reviewing colours", "Measuring server speed"], "Watching real users try the product"],
    ],
  },
];

// Leçons terminées par apprenant : { slug: [notes] }
const PROGRESS = {
  yasmine: { "python-for-beginners": [92, 88, 95, 90], "data-analysis-pandas": [85, 78], "sql-databases": [90], "git-github-essentials": [80, 86, 74] },
  mehdi: { "modern-javascript": [95, 90, 88], "react-zero-to-hero": [92, 85], "python-for-beginners": [80] },
  sarra: { "html-css-responsive": [96, 94, 90, 92], "react-zero-to-hero": [88, 91, 84], "modern-javascript": [90, 87] },
  omar: { "git-github-essentials": [90, 85, 88, 93], "python-for-beginners": [70, 76] },
  nour: { "data-analysis-pandas": [75], "sql-databases": [82, 79] },
  rania: { "ui-ux-figma": [98, 95, 93], "html-css-responsive": [85, 80, 78, 88] },
  youssef: { "python-for-beginners": [88, 90, 84], "sql-databases": [76] },
  ines: { "python-for-beginners": [72], "data-analysis-pandas": [80, 74] },
  hamza: { "docker-for-developers": [91, 87], "git-github-essentials": [85] },
};

// ─────────────────────────────────────────────
// Utilitaires
// ─────────────────────────────────────────────
function encryptPassword(text) {
  const { ENCRYPTION_KEY, ENCRYPTION_IV } = process.env;
  if (!ENCRYPTION_KEY || !ENCRYPTION_IV) {
    throw new Error("ENCRYPTION_KEY and ENCRYPTION_IV must be set in .env");
  }
  const cipher = crypto.createCipheriv(
    "aes-256-cbc",
    Buffer.from(ENCRYPTION_KEY, "hex"),
    Buffer.from(ENCRYPTION_IV, "hex")
  );
  return cipher.update(text, "utf8", "hex") + cipher.final("hex");
}

const daysAgo = (days, hour = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 0, 0, 0);
  return d;
};

const hoursAgo = (hours) => new Date(Date.now() - hours * 3600 * 1000);

const emailOf = (key, person) =>
  `${person.name}.${person.lastName}`.toLowerCase().replace(/\s+/g, "") + `@${DOMAIN}`;

// ─────────────────────────────────────────────
// Nettoyage
// ─────────────────────────────────────────────
const OLD_SEED_EMAILS = [
  /\.test@skillshare\.local$/,
  /^hist\.user\d+@skillshare\.local$/,
  /^seed_user@example\.com$/,
  /^admin\.test@soprastaff\.com$/,
];
const OLD_SEED_TITLES = [/^Seed Formation \d+$/, / - Test$/, /\(Seed\)$/];
const OLD_SEED_EVENTS = [
  "Daily Standup Test", "Demo Formation Python - Test", "Code Review Test", "Session Quiz Python",
];

async function purge(demoEmails) {
  const users = await User.find({
    $or: [...OLD_SEED_EMAILS.map((re) => ({ email: re })), { email: { $in: demoEmails } }],
  }).select("_id");
  const userIds = users.map((u) => u._id);

  const formations = await Formation.find({
    $or: [
      ...OLD_SEED_TITLES.map((re) => ({ title: re })),
      { title: { $in: COURSES.map((c) => c.title) } },
      { InstructorId: { $in: userIds } },
    ],
  }).select("_id");
  const formationIds = formations.map((f) => f._id);

  const lessons = await Lesson.find({ formationId: { $in: formationIds } }).select("_id");
  const lessonIds = lessons.map((l) => l._id);

  const questionnaires = await Questionnaire.find({ LessonId: { $in: lessonIds } });
  const questionIds = questionnaires.flatMap((q) => q.question);
  await Questionnaire.deleteMany({ _id: { $in: questionnaires.map((q) => q._id) } });
  const stillUsed = await Questionnaire.distinct("question", { question: { $in: questionIds } });
  const stillUsedSet = new Set(stillUsed.map(String));
  await Question.deleteMany({ _id: { $in: questionIds.filter((id) => !stillUsedSet.has(String(id))) } });

  const articles = await Article.find({ userId: { $in: userIds } }).select("_id comments poll");
  const articleIds = articles.map((a) => a._id);
  await Poll.deleteMany({ _id: { $in: articles.map((a) => a.poll).filter(Boolean) } });
  await Comment.deleteMany({
    $or: [{ userId: { $in: userIds } }, { _id: { $in: articles.flatMap((a) => a.comments) } }],
  });
  await Article.deleteMany({ _id: { $in: articleIds } });
  await SavedArticle.deleteMany({ $or: [{ userId: { $in: userIds } }, { articleId: { $in: articleIds } }] });

  await Progress.deleteMany({ $or: [{ formationId: { $in: formationIds } }, { userId: { $in: userIds } }] });
  await Lesson.deleteMany({ _id: { $in: lessonIds } });
  await Formation.deleteMany({ _id: { $in: formationIds } });
  await Follower.deleteMany({ $or: [{ followerId: { $in: userIds } }, { followingId: { $in: userIds } }] });
  await Notification.deleteMany({ $or: [{ recipient: { $in: userIds } }, { sender: { $in: userIds } }] });
  await Event.deleteMany({
    $or: [
      { userId: { $in: userIds } },
      { title: { $in: OLD_SEED_EVENTS } },
      { global: true, description: /#skillshare-demo$/ },
    ],
  });
  await CV.deleteMany({ userId: { $in: userIds } });
  await Profile.deleteMany({ userId: { $in: userIds } });
  await User.deleteMany({ _id: { $in: userIds } });

  console.log(`Removed ${userIds.length} users and ${formationIds.length} formations from previous seeds`);
}

// ─────────────────────────────────────────────
// Création
// ─────────────────────────────────────────────
async function createPeople() {
  const people = {};
  const userDocs = [];
  const profileDocs = [];
  let num = 70000001;

  const add = (key, person, email, password) => {
    const userId = new mongoose.Types.ObjectId();
    const profileId = new mongoose.Types.ObjectId();
    userDocs.push({
      _id: userId, email, pwd: encryptPassword(password), num: num++, profile: profileId,
      createdAt: daysAgo(150 - userDocs.length * 9),
    });
    profileDocs.push({
      _id: profileId, userId, name: person.name, lastName: person.lastName, sex: person.sex,
      specialty: person.specialty, bio: person.bio, profilePicture: avatar(person.sex, person.picture),
      country: "TN", government: person.government, followers: [], following: [],
    });
    people[key] = { ...person, _id: userId, email };
  };

  add("admin", ADMIN, ADMIN.email, ADMIN_PASSWORD);
  Object.entries(TRAINERS).forEach(([key, p]) => add(key, p, emailOf(key, p), PASSWORD));
  Object.entries(LEARNERS).forEach(([key, p]) => add(key, p, emailOf(key, p), PASSWORD));

  // insertMany évite le hook post('save') qui recrée un profil vide
  await User.insertMany(userDocs);
  await Profile.insertMany(profileDocs);
  return people;
}

async function createCourses(people) {
  const courses = {};

  for (const course of COURSES) {
    const formationId = new mongoose.Types.ObjectId();
    const lessonDocs = course.lessons.map(([title, description, duration, url], index) => ({
      _id: new mongoose.Types.ObjectId(),
      formationId,
      title,
      description,
      duration,
      order: index + 1,
      content: { type: "video", url },
      createdAt: daysAgo(course.daysAgo - index),
      isPublished: true,
    }));

    // insertMany évite la boucle post('save') -> updateTotalHours -> save
    await Formation.insertMany([{
      _id: formationId,
      InstructorId: people[course.trainer]._id,
      title: course.title,
      category: course.category,
      description: course.description,
      coverImage: `/images/courses/${course.slug}.svg`,
      status: course.status,
      accepted: true,
      maxSeats: course.maxSeats,
      averageRating: course.rating,
      totalHours: lessonDocs.reduce((sum, l) => sum + l.duration, 0),
      lessons: lessonDocs.map((l) => ({ lessonId: l._id })),
      enrolledSeats: course.learners.map((key) => ({ userId: people[key]._id })),
      createdAt: daysAgo(course.daysAgo),
      updatedAt: daysAgo(Math.max(course.daysAgo - 7, 0)),
    }]);
    await Lesson.insertMany(lessonDocs);

    // Quiz du cours : son titre doit être celui de la formation (page Puzzle)
    const questions = await Question.insertMany(
      course.quiz.map(([text, options, reponse]) => ({ text, options, reponse }))
    );
    await Questionnaire.create({
      LessonId: lessonDocs[lessonDocs.length - 1]._id,
      title: course.title,
      minscore: 60,
      question: questions.map((q) => q._id),
    });

    courses[course.slug] = { _id: formationId, lessons: lessonDocs, title: course.title };
  }

  return courses;
}

async function createProgress(people, courses) {
  const docs = [];
  for (const [learner, bySlug] of Object.entries(PROGRESS)) {
    for (const [slug, notes] of Object.entries(bySlug)) {
      docs.push({
        userId: people[learner]._id,
        formationId: courses[slug]._id,
        completedLessons: notes.map((note, i) => ({ LessonId: courses[slug].lessons[i]._id, note })),
      });
    }
  }
  await Progress.insertMany(docs);
}

async function createCommunity(people) {
  const ids = (...keys) => keys.map((k) => people[k]._id);

  const comment = (author, content, hours, likes = [], replies = []) =>
    Comment.create({
      userId: people[author]._id,
      content,
      postedAt: hoursAgo(hours),
      nbLikes: likes.map((k) => ({ userId: people[k]._id })),
      replies: replies.map((r) => r._id),
    });

  // Article 1 — astuces pandas
  const a1Reply = await comment("amira", "Exactly! And add .reset_index() at the end if you want a clean DataFrame back.", 20, ["mehdi", "yasmine"]);
  const a1c1 = await comment("mehdi", "The groupby + agg combo saved me a whole afternoon on our monthly report.", 22, ["amira"], [a1Reply]);
  const a1c2 = await comment("ines", "Tip 4 is gold. I used to loop over rows for this 😅", 18, ["nour"]);
  const article1 = await Article.create({
    userId: people.amira._id,
    title: "5 pandas tricks that will save you hours",
    content:
      "1. Use df.query() for readable filters.\n2. Chain operations with .pipe().\n3. Prefer .loc over chained indexing.\n4. Use .map() with a dict to recode categories instead of loops.\n5. groupby().agg() can compute several statistics in one pass.\n\nWhich one do you already use?",
    postedAt: hoursAgo(26),
    nbLikes: ids("yasmine", "mehdi", "nour", "ines", "youssef"),
    comments: [a1c1._id, a1c2._id],
  });

  // Article 2 — question SQL de Yasmine
  const a2Reply = await comment("yasmine", "It worked, thank you Sami! 🙏", 4, ["sami"]);
  const a2c1 = await comment(
    "sami",
    "Use the ON clause with both names: SELECT * FROM employees e JOIN departments d ON e.dept_id = d.id. The column names don't need to match.",
    5, ["yasmine", "nour", "omar"], [a2Reply]
  );
  const article2 = await Article.create({
    userId: people.yasmine._id,
    title: "How do I join two tables when the column names differ?",
    content:
      "In my HR dataset the employees table has dept_id but the departments table calls it id. Every JOIN I try returns nothing. What am I missing?",
    postedAt: hoursAgo(7),
    nbLikes: ids("nour", "ines"),
    comments: [a2c1._id],
  });

  // Article 3 — sondage
  const poll = await Poll.create({
    question: "Which topic should our next live workshop cover?",
    answers: [
      { _id: "opt1", label: "Testing React apps", nbChosen: ids("sarra", "mehdi", "omar").map((userId) => ({ userId })) },
      { _id: "opt2", label: "Web accessibility", nbChosen: ids("rania", "leila").map((userId) => ({ userId })) },
      { _id: "opt3", label: "TypeScript generics", nbChosen: ids("youssef").map((userId) => ({ userId })) },
      { _id: "opt4", label: "Data visualisation", nbChosen: ids("yasmine", "nour", "ines", "amira").map((userId) => ({ userId })) },
    ],
  });
  const article3 = await Article.create({
    userId: people.karim._id,
    title: "Vote for our next live workshop",
    content: "We run one live workshop every month. Pick the topic you want next — the most voted one goes into the calendar.",
    poll: poll._id,
    postedAt: hoursAgo(50),
    nbLikes: ids("sarra", "mehdi", "rania"),
  });

  // Article 4 — design
  const a4c1 = await comment("rania", "Great list. I'd add: tell people *why* it's empty, not only what to do.", 60, ["leila", "sarra"]);
  const article4 = await Article.create({
    userId: people.leila._id,
    title: "What makes a good empty state?",
    content:
      "An empty screen is a chance to guide the user. A good empty state:\n• explains what will appear here,\n• offers one clear next action,\n• uses a friendly illustration or icon,\n• never looks like an error.\n\nShare screenshots of empty states you like!",
    postedAt: hoursAgo(72),
    nbLikes: ids("rania", "sarra", "karim", "nour"),
    comments: [a4c1._id],
  });

  // Article 5 — réussite d'Omar
  const a5c1 = await comment("sami", "Congrats Omar! Next step: try rebasing a feature branch 😉", 95, ["omar"]);
  const article5 = await Article.create({
    userId: people.omar._id,
    title: "Just finished Git & GitHub Essentials 🎉",
    content: "Branching and pull requests finally clicked. Our QA team now reviews test scripts through PRs. Thanks Sami for the clear examples!",
    postedAt: hoursAgo(100),
    nbLikes: ids("sami", "mehdi", "hamza", "yasmine", "sarra", "youssef"),
    comments: [a5c1._id],
  });

  await SavedArticle.insertMany([
    { userId: people.yasmine._id, articleId: article1._id },
    { userId: people.yasmine._id, articleId: article4._id },
    { userId: people.mehdi._id, articleId: article1._id },
    { userId: people.sarra._id, articleId: article4._id },
  ]);

  return { article1, article2, article3, article4, article5 };
}

async function createFollows(people) {
  const pairs = [
    ["yasmine", "amira"], ["yasmine", "sami"], ["sarra", "yasmine"], ["mehdi", "yasmine"],
    ["mehdi", "karim"], ["sarra", "karim"], ["sarra", "leila"], ["rania", "leila"],
    ["omar", "sami"], ["hamza", "sami"], ["nour", "amira"], ["ines", "amira"],
    ["youssef", "amira"], ["youssef", "karim"], ["nour", "yasmine"],
  ];
  await Follower.insertMany(
    pairs.map(([from, to], i) => ({ followerId: people[from]._id, followingId: people[to]._id, followedAt: daysAgo(40 - i * 2) }))
  );
  for (const [from, to] of pairs) {
    await Profile.updateOne({ userId: people[from]._id }, { $addToSet: { following: people[to]._id } });
    await Profile.updateOne({ userId: people[to]._id }, { $addToSet: { followers: people[from]._id } });
  }
}

async function createNotifications(people) {
  const n = (to, from, message, type, hours, unread = true) => ({
    recipient: people[to]._id, sender: people[from]._id, message, type, time: hoursAgo(hours), unread,
  });
  await Notification.insertMany([
    n("yasmine", "sami", "Sami Trabelsi answered your question about SQL joins", "comment", 5),
    n("yasmine", "nour", "Nour Ayari liked your post", "like", 6),
    n("yasmine", "nour", "Nour Ayari started following you", "follow", 9),
    n("yasmine", "karim", "New live session scheduled: Workshop — build a React to-do app", "message", 30, false),
    n("yasmine", "amira", "You completed Python for Beginners. Your certificate is ready!", "message", 48, false),
    n("amira", "mehdi", "Mehdi Jaziri commented on your article", "comment", 22),
    n("amira", "yasmine", "Yasmine Gharbi started following you", "follow", 200, false),
    n("sami", "yasmine", "Yasmine Gharbi replied to your comment", "comment", 4),
    n("karim", "sarra", "Sarra Khelifi voted in your poll", "like", 40),
    n("leila", "rania", "Rania Dridi commented on your article", "comment", 60),
    n("omar", "sami", "Sami Trabelsi commented on your post", "comment", 95, false),
  ]);
}

async function createEvents(people) {
  const at = (days, hour) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(hour, 0, 0, 0);
    return d;
  };
  // Le suffixe de description permet de retrouver ces événements globaux au prochain seed
  const tag = (text) => `${text} #skillshare-demo`;
  await Event.insertMany([
    { global: true, title: "Kick-off: Data Science track", description: tag("Meet the trainers and plan your learning path."), color: "#5b4cf0", date: at(-6, 10) },
    { global: true, title: "Git workflow clinic", description: tag("Bring your merge conflicts, we solve them live."), color: "#ef4444", date: at(-3, 15) },
    { global: true, title: "Live Q&A — Python for Beginners", description: tag("Ask Amira anything about the first four lessons."), color: "#5b4cf0", date: at(1, 17) },
    { global: true, title: "Workshop: build a React to-do app", description: tag("Hands-on session with Karim. Laptop required."), color: "#06b6d4", date: at(3, 14) },
    { global: true, title: "Docker hands-on lab", description: tag("Containerise a Node.js API step by step."), color: "#0284c7", date: at(6, 10) },
    { global: true, title: "Design critique: portfolio reviews", description: tag("Leila reviews your Figma projects."), color: "#ec4899", date: at(9, 16) },
    { global: true, title: "SQL challenge night", description: tag("Ten HR-themed SQL puzzles, prizes for the top three."), color: "#0f766e", date: at(13, 18) },
    { global: true, title: "Career talk: from HR to data analyst", description: tag("Nour and Amira share how to switch careers."), color: "#f59e0b", date: at(17, 12) },
    { userId: people.yasmine._id, title: "Finish pandas lesson 3", description: "Cleaning data with pandas", color: "#22c55e", date: at(2, 9) },
    { userId: people.yasmine._id, title: "Revise SQL joins", description: "Before the SQL challenge night", color: "#0f766e", date: at(11, 19) },
  ]);
}

function writeVisitCounts() {
  const visits = {};
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const weekend = d.getDay() === 0 || d.getDay() === 6;
    visits[d.toISOString().slice(0, 10)] = (weekend ? 18 : 55) + ((i * 37) % 23);
  }
  const statsPath = path.join(__dirname, "..", "statistiques", "visit-count.json");
  fs.mkdirSync(path.dirname(statsPath), { recursive: true });
  fs.writeFileSync(statsPath, JSON.stringify(visits, null, 2), "utf8");
}

async function main() {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is missing in .env");
  await mongoose.connect(process.env.MONGO_URI);

  const demoEmails = [
    ADMIN.email,
    ...Object.entries(TRAINERS).map(([k, p]) => emailOf(k, p)),
    ...Object.entries(LEARNERS).map(([k, p]) => emailOf(k, p)),
  ];

  await purge(demoEmails);
  const people = await createPeople();
  const courses = await createCourses(people);
  await createProgress(people, courses);
  await createCommunity(people);
  await createFollows(people);
  await createNotifications(people);
  await createEvents(people);
  writeVisitCounts();

  console.log(`\n✅ Demo data ready: ${COURSES.length} courses, ${Object.keys(TRAINERS).length} trainers, ${Object.keys(LEARNERS).length} learners\n`);
  console.log("Accounts (password Test@123):");
  console.log(`  Learner : ${people.yasmine.email}`);
  console.log(`  Trainer : ${people.amira.email}`);
  console.log(`  Admin   : ${ADMIN.email} / ${ADMIN_PASSWORD}`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
