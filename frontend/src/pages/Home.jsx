import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Bot, Database, FileCheck2, Search, ShieldCheck } from "lucide-react";
import api from "../services/api";
import { LoadingBlock } from "../components/StateViews";

export default function Home() {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get("/foods")
      .then((res) => setFoods(res.data.slice(0, 3)))
      .catch(() => setFoods([]))
      .finally(() => setLoading(false));
  }, []);

  const search = (e) => {
    e.preventDefault();
    navigate(q.trim() ? `/foods?q=${encodeURIComponent(q.trim())}` : "/foods");
  };

  return (
    <div>
      <section className="bg-gradient-to-b from-leaf-50 to-white">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-leaf-700 shadow-sm">
              <ShieldCheck size={16} /> Evidence-focused food safety education
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
              Understand food toxins.
              <br />
              <span className="text-leaf-600">Make informed choices.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
              Explore structured educational information about naturally occurring toxins, associated foods,
              potential effects, prevention and safe handling.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/foods" className="rounded-xl bg-leaf-600 px-5 py-3 font-semibold text-white hover:bg-leaf-700">
                Explore Foods
              </Link>
              <Link to="/chat" className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-800">
                Ask AI
              </Link>
            </div>
            <form
              onSubmit={search}
              className="mt-8 flex max-w-2xl items-center gap-3 rounded-2xl border bg-white p-3 shadow-sm"
            >
              <Search className="text-slate-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="w-full outline-none"
                placeholder="Search a food or toxin..."
              />
              <button type="submit" className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
                Search
              </button>
            </form>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            [Database, "Structured knowledge", "Foods, toxins, and their relationships in one searchable place."],
            [Bot, "AI assistant", "Ask natural-language questions and retrieve information from approved knowledge."],
            [FileCheck2, "Verified publishing", "Bulk and AI-imported records go through administrator review."],
          ].map(([Icon, title, text]) => (
            <div className="card p-6" key={title}>
              <Icon className="text-leaf-600" />
              <h3 className="mt-4 text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
            </div>
          ))}
        </div>
        <div className="mt-16 flex items-end justify-between">
          <div>
            <p className="text-sm font-semibold text-leaf-700">Explore the database</p>
            <h2 className="mt-1 text-3xl font-bold">Featured foods</h2>
          </div>
          <Link to="/foods" className="flex items-center gap-2 text-sm font-semibold text-leaf-700">
            View all <ArrowRight size={16} />
          </Link>
        </div>
        {loading ? (
          <LoadingBlock label="Loading featured foods..." />
        ) : (
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {foods.map((f) => (
              <Link to={`/foods/${f.id}`} className="card p-5 hover:-translate-y-0.5 hover:shadow-md" key={f.id}>
                <div className="flex items-start justify-between">
                  <span className="rounded-full bg-leaf-50 px-3 py-1 text-xs font-semibold text-leaf-700">
                    {f.category?.name || "Uncategorized"}
                  </span>
                  <ArrowRight size={18} className="text-slate-400" />
                </div>
                <h3 className="mt-5 text-xl font-bold">{f.name}</h3>
                <p className="mt-1 text-xs italic text-slate-400">{f.scientific_name}</p>
                <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">{f.description}</p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
