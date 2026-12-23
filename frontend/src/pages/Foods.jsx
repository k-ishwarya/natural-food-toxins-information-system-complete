import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import api, { apiErrorMessage } from "../services/api";
import { LoadingBlock, ErrorBlock, EmptyBlock } from "../components/StateViews";

export default function Foods() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    api
      .get("/foods")
      .then((res) => setFoods(res.data))
      .catch((err) => setError(apiErrorMessage(err, "Couldn't load foods.")))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  useEffect(() => {
    const next = new URLSearchParams(params);
    q ? next.set("q", q) : next.delete("q");
    setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return foods;
    return foods.filter((f) => {
      const searchBlob = [
        f.name,
        f.scientific_name,
        f.description,
        f.category?.name,
        ...(f.toxins || []).flatMap((t) => [t.name, t.alternative_name, t.description]),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return searchBlob.includes(term);
    });
  }, [q, foods]);

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <div>
        <p className="text-sm font-semibold text-leaf-700">Knowledge base</p>
        <h1 className="mt-1 text-4xl font-bold">Foods</h1>
        <p className="mt-3 text-slate-600">Browse foods and the toxins associated with them.</p>
      </div>
      <div className="mt-7 flex items-center gap-3 rounded-2xl border bg-white p-3 shadow-sm">
        <Search className="text-slate-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full outline-none"
          placeholder="Search food, category or toxin (e.g. Solanine, Potato)..."
        />
      </div>

      {loading && <LoadingBlock label="Loading foods..." />}
      {!loading && error && <ErrorBlock message={error} onRetry={load} />}
      {!loading && !error && (
        <>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((f) => (
              <Link key={f.id} to={`/foods/${f.id}`} className="card p-6 hover:shadow-md">
                <span className="rounded-full bg-leaf-50 px-3 py-1 text-xs font-semibold text-leaf-700">
                  {f.category?.name || "Uncategorized"}
                </span>
                <h2 className="mt-5 text-xl font-bold">{f.name}</h2>
                <p className="mt-1 text-xs italic text-slate-400">{f.scientific_name}</p>
                <p className="mt-4 text-sm leading-6 text-slate-600">{f.description}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {(f.toxins || []).map((t) => (
                    <span key={t.id} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                      {t.name}
                      {t.alternative_name && (
                        <span className="ml-1 text-[11px] text-slate-500 font-normal">
                          ({t.alternative_name})
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
          {!filtered.length && <EmptyBlock message="No matching food found." />}
        </>
      )}
    </div>
  );
}
