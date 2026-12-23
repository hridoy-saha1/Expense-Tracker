# Personal Expense Tracker

A full-stack personal finance dashboard built with Next.js 16, TypeScript, MongoDB, and Mongoose.

## Features

- Secure registration, login, logout, and HTTP-only JWT sessions
- User-isolated transaction create, read, update, and delete operations
- Income and expense summaries, recent transactions, and monthly filtering
- Search, category/type/month filters, sorting, pagination, and CSV export
- Recharts income/expense and category visualizations
- Deterministic spending analysis plus optional AI analysis
- Monthly category budgets with used, remaining, and limit warnings
- Per-user display currency preferences, including BDT by default
- Responsive desktop/mobile navigation and persisted dark mode
- Loading, empty, validation, confirmation, and error states

## Technology Stack

- Next.js App Router and React 19
- TypeScript and Tailwind CSS
- MongoDB and Mongoose
- Jose JWT and bcryptjs
- React Hook Form and Zod
- Recharts, Lucide React, and Sonner

## Installation

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Environment Variables

```env
MONGODB_URI=mongodb://127.0.0.1:27017/expense-tracker
JWT_SECRET=replace-with-at-least-32-random-characters
AI_API_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Create a MongoDB database locally or in MongoDB Atlas. Set `MONGODB_URI` to the Atlas connection string and `JWT_SECRET` to a strong random value of at least 32 characters. `AI_API_KEY` is optional; if omitted, the app performs a deterministic analysis from actual expense records.

## Authentication

Passwords are hashed with bcrypt before storage. The server signs a JWT and stores it in an HTTP-only, SameSite=Lax cookie. Every protected route derives the user ID from the verified session; client-provided user IDs are never trusted.

## API Routes

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Current user |
| GET/POST | `/api/transactions` | List/create transactions |
| GET/PATCH/DELETE | `/api/transactions/[id]` | Read/update/delete a transaction |
| GET | `/api/dashboard` | Dashboard data |
| GET/POST | `/api/budgets` | List/create budgets |
| DELETE | `/api/budgets/[id]` | Delete a budget |
| POST | `/api/ai/analyze` | Analyze spending |

## Project Structure

```text
app/
  login/
  register/
  api/
  dashboard/
components/
lib/
models/
proxy.ts
```

## Commands

```bash
npm run dev
npm run lint
npm test
npm run build
npm start
```

## Deployment

1. Push the repository to GitHub or GitLab.
2. Import it in Vercel.
3. Add `MONGODB_URI`, `JWT_SECRET`, `AI_API_KEY`, and `NEXT_PUBLIC_APP_URL` to Vercel environment variables.
4. Configure the MongoDB Atlas network allowlist and database user.
5. Deploy and set `NEXT_PUBLIC_APP_URL` to the final production URL.

## Demo Credentials

Create a demo account through `/register`. No demo credentials are committed because this project uses real database authentication.
