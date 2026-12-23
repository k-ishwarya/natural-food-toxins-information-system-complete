import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    const result = mode === "login" ? await login(email, password) : await register(name, email, password);
    setBusy(false);
    if (result.ok) navigate("/");
    else setError(result.error);
  };

  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <div className="card p-8">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-leaf-100 text-leaf-700">
          <ShieldCheck />
        </div>
        <h1 className="mt-5 text-center text-2xl font-bold">{mode === "login" ? "Welcome back" : "Create an account"}</h1>
        <p className="mt-2 text-center text-sm text-slate-500">
          {mode === "login" ? "Sign in with your FoodTox Info account." : "Sign up to save favorites and use the AI assistant."}
        </p>

        <form onSubmit={submit}>
          {mode === "register" && (
            <label className="mt-7 block text-sm font-semibold">
              Name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="mt-2 w-full rounded-xl border px-4 py-3"
                placeholder="Jane Doe"
              />
            </label>
          )}
          <label className="mt-4 block text-sm font-semibold">
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-2 w-full rounded-xl border px-4 py-3"
              placeholder="you@example.com"
            />
          </label>
          <label className="mt-4 block text-sm font-semibold">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={4}
              className="mt-2 w-full rounded-xl border px-4 py-3"
            />
          </label>

          {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

          <button disabled={busy} className="mt-6 w-full rounded-xl bg-slate-900 py-3 font-semibold text-white disabled:opacity-60">
            {busy ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
          </button>
        </form>

        <button
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError("");
          }}
          className="mt-5 w-full text-center text-xs font-semibold text-leaf-700"
        >
          {mode === "login" ? "New here? Create an account" : "Already have an account? Log in"}
        </button>

        <div className="mt-6 border-t pt-4">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setEmail("admin@foodtox.com");
              setPassword("Admin@123");
              setError("");
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Fill Demo Admin (admin@foodtox.com)
          </button>
        </div>
      </div>
    </div>
  );
}
