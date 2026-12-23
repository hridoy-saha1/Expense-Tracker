# 💰 Personal Expense Tracker

A modern, full-stack personal finance management application built with **Next.js 16, TypeScript, MongoDB, and Tailwind CSS**. Track your income and expenses, manage monthly budgets, visualize financial activities, and understand your spending habits with AI-powered insights.

<p align="center">
  <a href="https://expensetracker-woad-five.vercel.app">
    <strong>🚀 Visit Live Application</strong>
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js"/>
  <img src="https://img.shields.io/badge/TypeScript-Ready-blue?logo=typescript" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/MongoDB-Database-green?logo=mongodb" alt="MongoDB"/>
  <img src="https://img.shields.io/badge/Tailwind-CSS-38B2AC?logo=tailwindcss" alt="Tailwind CSS"/>
  <img src="https://img.shields.io/badge/Deployment-Vercel-black?logo=vercel" alt="Vercel"/>
</p>

---

## 🌐 Live Demo

**Live Website:** https://expensetracker-woad-five.vercel.app

**Login Page:** https://expensetracker-woad-five.vercel.app/login

Create your own account using the registration page to explore the application.

---

## ✨ Key Features

### 🔐 Authentication & Security
- Secure user registration and login.
- JWT-based authentication.
- HTTP-only authentication cookies.
- Password hashing with bcrypt.
- Protected API routes.
- User-specific data isolation.

### 💳 Transaction Management
- Add, view, edit, and delete transactions.
- Support for income and expense transactions.
- Organize transactions by category.
- Add transaction titles, amounts, dates, and notes.
- Search and filter transactions.
- Sorting and pagination.
- Export transaction records as CSV.

### 📊 Interactive Dashboard
- Total income overview.
- Total expense overview.
- Current balance calculation.
- Total transaction count.
- Recent transaction history.
- Monthly financial summaries.
- Interactive charts and visualizations.

### 🤖 AI Spending Analysis
- Identify highest spending categories.
- Analyze spending patterns.
- Generate personalized spending suggestions.
- Deterministic analysis when an AI API key is unavailable.

### 🎯 Monthly Budget Management
- Create monthly category budgets.
- Monitor spending against budget limits.
- Track remaining budget amounts.
- Visualize budget progress.
- Receive budget limit warnings.

### 🎨 Personalization & User Experience
- Responsive desktop and mobile interface.
- Dark mode and light mode.
- Persistent theme preferences.
- Multiple currency display options.
- Bangladeshi Taka (৳ BDT) as the default currency.
- Per-user currency preferences.
- Loading, empty, success, error, and validation states.

**Currency note:** Changing the selected currency updates the displayed currency format only. It does not convert transaction values using exchange rates.

---

## 🛠️ Technology Stack

| Technology | Usage |
|---|---|
| Next.js 16 | Full-stack React framework |
| React 19 | User interface |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| MongoDB | Database |
| Mongoose | Database modeling |
| Jose | JWT authentication |
| bcryptjs | Password hashing |
| React Hook Form | Form management |
| Zod | Schema validation |
| Recharts | Charts and visualization |
| Lucide React | Icons |
| Sonner | Toast notifications |

---

## 📸 Application Preview

Add your actual application screenshots here.

| Dashboard | Transactions |
|---|---|
| Add dashboard screenshot | Add transactions screenshot |

| Analytics | Dark Mode |
|---|---|
| Add analytics screenshot | Add dark mode screenshot |

---

## 📁 Project Structure

```text
expense-tracker/
│
├── app/
│   ├── api/
│   │   ├── auth/
│   │   ├── transactions/
│   │   ├── dashboard/
│   │   ├── budgets/
│   │   └── ai/
│   │
│   ├── login/
│   ├── register/
│   └── dashboard/
│
├── components/
├── lib/
├── models/
├── public/
│
├── proxy.ts
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

---

## ⚙️ Installation & Setup

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/hridoy-saha1/Expense-Tracker.git
```

### 2. Navigate to the Project Directory

```bash
cd Expense-Tracker
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory.

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
AI_API_KEY=your_openai_api_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Environment Variables:**

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret key for signing JWT sessions |
| `AI_API_KEY` | Optional API key for AI spending analysis |
| `NEXT_PUBLIC_APP_URL` | Application base URL |

**Important:** Never commit `.env.local` or expose your API keys, database credentials, or JWT secret publicly.

### 5. Run the Development Server

```bash
npm run dev
```

Open your browser and visit:

http://localhost:3000

---

## 🔗 API Endpoints

The application provides REST API endpoints for authentication, transactions, dashboard analytics, budgets, and AI analysis.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate user |
| POST | `/api/auth/logout` | Log out user |
| GET | `/api/auth/me` | Get authenticated user |

### Transactions

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/transactions` | Retrieve transactions |
| POST | `/api/transactions` | Create transaction |
| GET | `/api/transactions/[id]` | Get transaction details |
| PATCH | `/api/transactions/[id]` | Update transaction |
| DELETE | `/api/transactions/[id]` | Delete transaction |

### Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard` | Retrieve dashboard statistics |

### Budgets

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/budgets` | Retrieve budgets |
| POST | `/api/budgets` | Create a budget |
| DELETE | `/api/budgets/[id]` | Delete a budget |

### AI Analysis

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/ai/analyze` | Generate spending analysis |

---

## 🔒 Security

Security is an important part of this application.

- Passwords are hashed before being stored.
- Authentication uses signed JWT sessions.
- HTTP-only cookies help protect session tokens from JavaScript access.
- Protected endpoints verify the authenticated user.
- Transaction and budget operations are scoped to the authenticated user.
- Sensitive environment variables are kept outside the source code.

---

## 🚀 Deployment

This application is deployed using **Vercel**.

To deploy your own instance:

1. Push your project to GitHub.
2. Import the repository into Vercel.
3. Configure the required environment variables.
4. Set up your MongoDB Atlas database.
5. Configure MongoDB network access.
6. Set `NEXT_PUBLIC_APP_URL` to your production URL.
7. Deploy the application.

**Live Deployment:**  
https://expensetracker-woad-five.vercel.app

---

## 🧪 Available Scripts

```bash
npm run dev       # Start development server
npm run build     # Build production application
npm start         # Start production server
npm run lint      # Run ESLint
npm test          # Run tests (if configured)
```

---

## 👨‍💻 Author

**Hridoy Saha**

- GitHub: [@hridoy-saha1](https://github.com/hridoy-saha1)
- Project Repository: [Expense-Tracker](https://github.com/hridoy-saha1/Expense-Tracker)
- Live Application: [Personal Expense Tracker](https://expensetracker-woad-five.vercel.app)

---

## 📄 License

This project is created for educational and portfolio purposes.

---

<p align="center">
  <strong>Built with ❤️ using Next.js, TypeScript, and MongoDB.</strong>
</p>