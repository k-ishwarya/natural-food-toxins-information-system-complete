import React from "react";
import { Link, NavLink, Navigate, Route, Routes } from "react-router-dom";
import { Leaf, LogOut, ShieldCheck } from "lucide-react";
import Home from "./pages/Home";
import Foods from "./pages/Foods";
import FoodDetails from "./pages/FoodDetails";
import Toxins from "./pages/Toxins";
import ToxinDetails from "./pages/ToxinDetails";
import Chatbot from "./pages/Chatbot";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import { useAuth } from "./context/AuthContext";

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== "ADMIN") return <Navigate to="/" replace />;
  return children;
}

function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="text-6xl">🔎</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">Page not found</h1>
      <p className="mt-2 text-slate-500">The page you're looking for doesn't exist.</p>
      <Link to="/" className="mt-6 inline-block rounded-xl bg-leaf-600 px-5 py-3 text-sm font-semibold text-white">
        Back home
      </Link>
    </div>
  );
}

function Layout({ children }) {
  const { user, logout } = useAuth();
  const nav = [
    ["/foods", "Foods"],
    ["/toxins", "Toxins"],
    ["/chat", "AI Assistant"],
    ...(user?.role === "ADMIN" ? [["/admin", "Admin"]] : []),
  ];
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link to="/" className="flex items-center gap-2 font-bold text-slate-900">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-leaf-100 text-leaf-700">
              <Leaf size={20} />
            </span>
            FoodTox <span className="hidden text-slate-400 sm:inline">Info</span>
          </Link>
          <nav className="hidden gap-6 md:flex">
            {nav.map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  isActive ? "font-semibold text-leaf-700" : "text-slate-600 hover:text-slate-900"
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          {user ? (
            <div className="flex items-center gap-3">
              <span className="hidden text-sm text-slate-600 sm:inline">Hi, {user.name.split(" ")[0]}</span>
              <button
                onClick={logout}
                className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
              >
                <LogOut size={15} /> Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
              Login
            </Link>
          )}
        </div>
      </header>
      <main>{children}</main>
      <footer className="mt-20 border-t bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-slate-500 sm:flex-row sm:justify-between">
          <span>© 2026 FoodTox Info — College Mini Project</span>
          <span className="flex items-center gap-2">
            <ShieldCheck size={16} /> Educational information, not medical advice.
          </span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/foods" element={<Foods />} />
        <Route path="/foods/:id" element={<FoodDetails />} />
        <Route path="/toxins" element={<Toxins />} />
        <Route path="/toxins/:id" element={<ToxinDetails />} />
        <Route path="/chat" element={<Chatbot />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <Admin />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
