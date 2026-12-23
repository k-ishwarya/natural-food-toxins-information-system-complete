import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import api, { apiErrorMessage } from "../services/api";
import { LoadingBlock, ErrorBlock } from "../components/StateViews";

export default function ToxinDetails() {
  const { id } = useParams();
  const [toxin, setToxin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    api
      .get(`/toxins/${id}`)
      .then((res) => setToxin(res.data))
      .catch((err) => setError(apiErrorMessage(err, "This toxin couldn't be loaded.")))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  if (loading) return <div className="mx-auto max-w-5xl px-5 py-12"><LoadingBlock label="Loading toxin..." /></div>;
  if (error) return <div className="mx-auto max-w-5xl px-5 py-12"><ErrorBlock message={error} onRetry={load} /></div>;
  if (!toxin) return <div className="mx-auto max-w-6xl px-5 py-16">Toxin not found.</div>;

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <Link to="/toxins" className="inline-flex items-center gap-2 text-sm text-slate-500">
        <ArrowLeft size={16} /> Back to toxins
      </Link>
      <div className="mt-7 card p-8">
        <span className="rounded-full bg-leaf-50 px-3 py-1 text-xs font-semibold text-leaf-700">Toxin information</span>
        <h1 className="mt-5 text-4xl font-bold">{toxin.name}</h1>
        {toxin.alternative_name && (
          <p className="mt-1 text-sm text-slate-500 font-medium">
            Also known as: {toxin.alternative_name}
          </p>
        )}
        <p className="mt-4 leading-7 text-slate-600">{toxin.description}</p>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <section className="rounded-2xl bg-slate-50 p-5">
            <h2 className="font-bold">Potential effects</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{toxin.health_effects}</p>
          </section>
          <section className="rounded-2xl bg-slate-50 p-5">
            <h2 className="font-bold">Prevention / risk reduction</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{toxin.prevention}</p>
          </section>
        </div>

        <h2 className="mt-10 text-xl font-bold">Associated foods</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {(toxin.foods || []).map((f) => (
            <Link key={f.id} to={`/foods/${f.id}`} className="rounded-lg border px-3 py-2 text-sm hover:bg-slate-50">
              {f.name}
            </Link>
          ))}
          {!toxin.foods?.length && <p className="text-sm text-slate-500">No linked foods yet.</p>}
        </div>

        <div className="mt-10 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <ShieldAlert className="text-amber-700" />
          <p className="mt-2 text-sm leading-6 text-amber-900">
            Use authoritative food-safety guidance for preparation details. If exposure is suspected, seek
            professional medical or poison-control advice.
          </p>
        </div>
        {toxin.source_note && <p className="mt-8 text-sm text-slate-500">Reference note: {toxin.source_note}</p>}
      </div>
    </div>
  );
}
