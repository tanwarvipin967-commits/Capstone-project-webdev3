# SpendWise — Personal Expense & Budget Tracker

A full-stack personal finance web application built with the MERN stack to log daily income and expenses, visualize spending patterns, and stay within monthly budget limits.

## Features

- **Secure Authentication:** User registration and login powered by JWT and `bcryptjs` password hashing with protected routes.
- **Transaction Management:** Add, edit, and delete income or expense records seamlessly.
- **Search & Filters:** Quickly filter transactions by keyword, category, or transaction type.
- **Spending Analytics:** Visual category-wise expense breakdown using interactive `Recharts` graphs.
- **Smart Budget Alerts:** Real-time alerts on the dashboard when monthly expenses cross 80% or 100% of the set budget.
- **CSV Export:** Download transaction history in `.csv` format with a single click.

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, React Router, Axios, Recharts, Lucide Icons
- **Backend:** Node.js, Express.js, JWT, Bcrypt.js, CORS
- **Database:** MongoDB Atlas with Mongoose

## Environment Variables

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key