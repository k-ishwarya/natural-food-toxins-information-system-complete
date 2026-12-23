import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Bot, BookOpen, ShieldCheck } from "lucide-react";
import api, { apiErrorMessage } from "../services/api";
import { LoadingBlock, ErrorBlock } from "../components/StateViews";

export default function FoodDetails() {
  const { id } = useParams();
  const [food, setFood] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    api
      .get(`/foods/${id}`)
      .then((res) => setFood(res.data))
      .catch((err) => setError(apiErrorMessage(err, "This food couldn't be loaded.")))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  if (loading) return <div className="mx-auto max-w-5xl px-5 py-12"><LoadingBlock label="Loading food..." /></div>;
  if (error) return <div className="mx-auto max-w-5xl px-5 py-12"><ErrorBlock message={error} onRetry={load} /></div>;
  if (!food) return <div className="mx-auto max-w-6xl px-5 py-16">Food not found.</div>;

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <Link to="/foods" className="inline-flex items-center gap-2 text-sm text-slate-500">
        <ArrowLeft size={16} /> Back to foods
      </Link>
      <div className="mt-7 card overflow-hidden">
        <div className="bg-gradient-to-r from-leaf-700 to-leaf-500 p-8 text-white">
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            {food.category?.name || "Uncategorized"}
          </span>
          <h1 className="mt-5 text-4xl font-bold">{food.name}</h1>
          <p className="mt-2 italic text-white/75">{food.scientific_name}</p>
        </div>
        <div className="p-8">
          <h2 className="text-xl font-bold">About</h2>
          <p className="mt-3 leading-7 text-slate-600">{food.description}</p>

          <h2 className="mt-10 text-xl font-bold">Associated toxins</h2>
          <div className="mt-5 space-y-5">
            {(food.toxins || []).map((t) => (
              <div className="rounded-2xl bg-slate-50 p-5" key={t.id}>
                <div className="flex flex-wrap items-baseline gap-2">
                  <Link to={`/toxins/${t.id}`} className="font-bold text-leaf-700 hover:underline">
                    {t.name}
                  </Link>
                  {t.alternative_name && (
                    <span className="text-xs text-slate-500 font-normal">
                      (Also known as: {t.alternative_name})
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600">{t.description}</p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Potential effects</p>
                    <p className="mt-1 text-sm text-slate-600">{t.health_effects}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Prevention</p>
                    <p className="mt-1 text-sm text-slate-600">{t.prevention}</p>
                  </div>
                </div>
              </div>
            ))}
            {!food.toxins?.length && (
              <p className="text-sm text-slate-500">No toxins are currently linked to this food.</p>
            )}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/chat" className="inline-flex items-center gap-2 rounded-xl bg-leaf-600 px-4 py-3 text-sm font-semibold text-white">
              <Bot size={17} /> Ask AI about this food
            </Link>
            <span className="inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm text-slate-600">
              <BookOpen size={17} /> References should be verified before publication
            </span>
          </div>
          <div className="mt-8 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
            <ShieldCheck className="mb-2" size={18} /> Educational information only. This page does not diagnose or treat illness.
          </div>
        </div>
      </div>
    </div>
  );
}
