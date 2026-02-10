import { useState, useEffect } from 'react';

// Components
import { Login } from './components/Login';
import { AdminDashboard } from './components/AdminDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { Button } from './components/ui/button';
import { LogOut } from 'lucide-react';
import { Toaster } from 'sonner';

// For decoding JWT tokens
import { jwtDecode } from "jwt-decode";
import type { JwtPayload } from "jwt-decode";
import type { User } from './types/User';

// Custom interface for our JWT token structure
interface MyToken extends JwtPayload {
  sub: string;       // User ID
  email: string;     // User email
  role: string;      // User role: Admin or Teacher
}

function App() {
  // State to store the currently logged-in user
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Restore user from localStorage on app load
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const restoreUser = () => {
      try {
        // Decode JWT and populate currentUser state
        const decoded = jwtDecode<MyToken>(token);
        setCurrentUser({
          userId: Number(decoded.sub),
          username: decoded.email,
          role: decoded.role,
          mustChangePassword: JSON.parse(localStorage.getItem("mustChangePassword") || "false")
        });
      } catch (err) {
        console.error("Invalid token:", err);
        // Clear invalid token from localStorage
        localStorage.removeItem("token");
      }
    };
    restoreUser();
  }, []);

  // Callback passed to Login component to set logged-in user
  const handleLogin = (userData: User) => {
    setCurrentUser(userData);
  };

  // Logout: clear user data from state and localStorage
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("mustChangePassword");
    setCurrentUser(null);
  };

  // If no user is logged in, show login page
  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <>
      {/* Toast notifications */}
      <Toaster position="top-center" />

      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        {/* Header */}
        <header className="bg-white border-b shadow-sm">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1>Meal Billing System</h1>
                {/* Show role-based subtitle */}
                <p className="text-sm text-gray-600">
                  {currentUser.role === 'Admin' ? 'Administrator Panel' : 'Teacher Portal'}
                </p>
              </div>
              
              {/* User info and logout button */}
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm">{currentUser.username}</p>
                  <p className="text-xs text-gray-600 capitalize">{currentUser.role}</p>
                </div>
                <Button onClick={handleLogout} variant="outline" size="sm">
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="container mx-auto px-4 py-8">
          {currentUser.role === 'Admin' ? (
            <AdminDashboard user={currentUser} />
          ) : (
            <TeacherDashboard user={currentUser} />
          )}
        </main>
      </div>
    </>
  );
}

export default App;
