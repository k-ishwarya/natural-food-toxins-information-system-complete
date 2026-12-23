import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import api, { apiErrorMessage } from "../services/api";
import { LoadingBlock, ErrorBlock, EmptyBlock } from "../components/StateViews";

export default function Toxins() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  const [toxins, setToxins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    api
      .get("/toxins")
      .then((res) => setToxins(res.data))
      .catch((err) => setError(apiErrorMessage(err, "Couldn't load toxins.")))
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
    if (!term) return toxins;
    return toxins.filter((t) =>
      [t.name, t.alternative_name, t.description, ...(t.foods || []).map((f) => f.name)]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [q, toxins]);

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-sm font-semibold text-leaf-700">Knowledge base</p>
      <h1 className="mt-1 text-4xl font-bold">Toxins</h1>
      <p className="mt-3 text-slate-600">Explore toxin concepts and their associated foods.</p>
      <div className="mt-7 flex items-center gap-3 rounded-2xl border bg-white p-3 shadow-sm">
        <Search className="text-slate-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full outline-none"
          placeholder="Search toxin, alternative name (e.g. Solanine), or food..."
        />
      </div>

      {loading && <LoadingBlock label="Loading toxins..." />}
      {!loading && error && <ErrorBlock message={error} onRetry={load} />}
      {!loading && !error && (
        <>
          <div className="mt-8 space-y-4">
            {filtered.map((t) => (
              <Link to={`/toxins/${t.id}`} key={t.id} className="card block p-6 hover:shadow-md">
                <div className="flex flex-col justify-between gap-4 sm:flex-row">
                  <div>
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h2 className="text-xl font-bold">{t.name}</h2>
                      {t.alternative_name && (
                        <span className="text-xs text-slate-400">
                          (Also: {t.alternative_name})
                        </span>
                      )}
                    </div>
                    <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{t.description}</p>
                  </div>
                  <div className="shrink-0">
                    {(t.foods || []).map((f) => (
                      <span key={f.id} className="mr-2 inline-block rounded-lg bg-leaf-50 px-3 py-1 text-xs font-semibold text-leaf-700">
                        {f.name}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
          {!filtered.length && <EmptyBlock message="No matching toxin found." />}
        </>
      )}
    </div>
  );
}
