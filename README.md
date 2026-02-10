# Attendance-Based Meal Billing System

![React](https://img.shields.io/badge/React-17.0.2-blue?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-4.4.0-yellow?logo=vite)
![ASP.NET Core](https://img.shields.io/badge/ASP.NET_Core-7.0-green?logo=dotnet)

A full-stack web application to manage teacher attendance, daily meals, automated billing, and payments.  
Admins can track attendance, manage menus and rates, generate bills, and monitor payments.  
Teachers can view attendance, daily menus, and their bills.

---

## Features

### Admin Panel

- Mark attendance for teachers
- Add/update teachers
- Manage menu items and daily rates
- Configure billing rules
- Generate and view bills
- Track payments

### Teacher Portal

- View daily menu
- View daily rates
- View attendance history
- View generated bills and payment status

### Common Features

- Role-based access (Admin / Teacher)
- JWT-based authentication
- Responsive UI

---

## Tech Stack

**Frontend:**

- React + Vite
- TailwindCSS
- Sonner (toaster notifications)

**Backend:**

- ASP.NET Core Web API
- Entity Framework Core
- JWT Authentication

**Database:**

- SQL Server

---

## Screenshots

### Login Page

![Login Page](screenshots/login.PNG)

### Admin Dashboard

![Admin Dashboard](screenshots/admin_dashboard.PNG)

### Teacher Dashboard

![Teacher Dashboard](screenshots/teacher_dashboard.PNG)

---

## Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/moinarshad2004/attendance-based-meal-billing-system.git
cd attendance-based-meal-billing-system
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

If you need to change the backend URL, update the `vite.config.ts` (or `vite.config.js`) `server.proxy` section:

```ts
server: {
  proxy: {
    '/api': {
      target: 'https://localhost:7158', // Replace with your backend URL
      changeOrigin: true,
      secure: false
    }
  }
}
```

### 3. Backend Setup

1. Open the solution in Visual Studio

2. Restore NuGet packages

3. Update appsettings.json with your database connection string (see configuration section)

4. Run the backend (Ctrl+F5)
