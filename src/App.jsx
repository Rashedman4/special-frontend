import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/auth/Login";
import SignUp from "./pages/auth/SignUp";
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
        <Route path="*" element={<div className="p-6">404 - Not Found</div>} />
      </Routes>
    </BrowserRouter>
  );
}
