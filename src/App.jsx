import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/auth/Login";
import SignUp from "./pages/auth/SignUp";
import AdminPage from "./pages/admin/AdminPage";
import UsersManagementPage from "./pages/admin/UsersManagementPage";
import CommunitiesManagementPage from "./pages/admin/CommunitiesManagementPage";
export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem("user");
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth/login" element={<Login onLogin={setUser} />} />
        <Route path="/auth/sign-up" element={<SignUp onLogin={setUser} />} />
        <Route
          path="/admin"
          element={<AdminPage user={user} onLogout={handleLogout} />}
        />
        <Route
          path="/admin/users"
          element={<UsersManagementPage user={user} onLogout={handleLogout} />}
        />

        <Route
          path="/admin/communities"
          element={
            <CommunitiesManagementPage user={user} onLogout={handleLogout} />
          }
        />

        <Route path="*" element={<div className="p-6">404 - Not Found</div>} />
      </Routes>
    </BrowserRouter>
  );
}
