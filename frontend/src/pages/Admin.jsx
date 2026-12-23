import React, { useEffect, useState } from "react";
import { CheckCircle2, Database, Download, FileSpreadsheet, ShieldCheck, Upload, Users, X } from "lucide-react";
import api, { apiErrorMessage } from "../services/api";
import { LoadingBlock, ErrorBlock } from "../components/StateViews";

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("");
  const [importing, setImporting] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const load = () => {
    setLoading(true);
    setError("");
    Promise.all([api.get("/admin/dashboard"), api.get("/admin/pending")])
      .then(([d, p]) => {
        setStats(d.data);
        setPending(p.data);
      })
      .catch((err) => setError(apiErrorMessage(err, "Couldn't load the admin dashboard.")))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const importFile = async () => {
    if (!file) {
      setStatus("Choose a CSV or Excel file first.");
      return;
    }
    setImporting(true);
    setStatus("");
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await api.post("/admin/import", form, { headers: { "Content-Type": "multipart/form-data" } });
      setStatus(`${res.data.created_pending_records} new record(s) queued for review.`);
      setFile(null);
      load();
    } catch (err) {
      setStatus(apiErrorMessage(err, "Import failed."));
    } finally {
      setImporting(false);
    }
  };

  const review = async (item, action) => {
    setBusyId(`${item.type}-${item.id}`);
    try {
      await api.post(`/admin/pending/${item.type}/${item.id}/${action}`);
      setPending((p) => p.filter((x) => !(x.type === item.type && x.id === item.id)));
      setStats((s) => (s ? { ...s, pending: s.pending - 1, foods: action === "approve" && item.type === "food" ? s.foods + 1 : s.foods, toxins: action === "approve" && item.type === "toxin" ? s.toxins + 1 : s.toxins } : s));
    } catch (err) {
      setStatus(apiErrorMessage(err, "That action failed."));
    } finally {
      setBusyId(null);
    }
  };

  const approveAll = async () => {
    setBusyId("all");
    try {
      await api.post("/admin/pending/approve-all");
      setStatus("All pending items have been approved!");
      load();
    } catch (err) {
      setStatus(apiErrorMessage(err, "Failed to approve all."));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <div className="mx-auto max-w-6xl px-5 py-12"><LoadingBlock label="Loading admin dashboard..." /></div>;
  if (error) return <div className="mx-auto max-w-6xl px-5 py-12"><ErrorBlock message={error} onRetry={load} /></div>;

  const cards = [
    [Database, "Foods", stats.foods],
    [FileSpreadsheet, "Toxins", stats.toxins],
    [Users, "Users", stats.users],
    [CheckCircle2, "Pending review", stats.pending],
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-leaf-700">Administration</p>
          <h1 className="mt-1 text-4xl font-bold">Knowledge dashboard</h1>
          <p className="mt-3 text-slate-600">Manage trusted food-toxin information and review imported records.</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-leaf-50 px-3 py-2 text-xs font-semibold text-leaf-700">
          <ShieldCheck size={15} /> ADMIN
        </span>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([I, l, v]) => (
          <div className="card p-5" key={l}>
            <I className="text-leaf-600" />
            <p className="mt-4 text-sm text-slate-500">{l}</p>
            <p className="mt-1 text-3xl font-bold">{v}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 card p-6">
        <h2 className="text-xl font-bold">Bulk import</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Upload a CSV/Excel file with <code className="rounded bg-slate-100 px-1">food_name</code> and{" "}
          <code className="rounded bg-slate-100 px-1">toxin</code> columns (optionally{" "}
          <code className="rounded bg-slate-100 px-1">description</code> and{" "}
          <code className="rounded bg-slate-100 px-1">toxin_description</code>). Imported rows are added as pending
          review, never published directly.
        </p>
        <div className="mt-5 rounded-2xl border-2 border-dashed p-8 text-center">
          <FileSpreadsheet className="mx-auto text-leaf-600" />
          <input
            className="mt-4 block w-full text-sm"
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={importFile}
              disabled={importing}
              className="inline-flex items-center gap-2 rounded-xl bg-leaf-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-leaf-700 disabled:opacity-60"
            >
              <Upload size={16} /> {importing ? "Importing..." : "Import for review"}
            </button>
            <a
              href="/natural_food_toxins_database.csv"
              download="natural_food_toxins_database.csv"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download size={16} /> Download 26-Food Dataset CSV
            </a>
          </div>
        </div>
      </div>

      {status && <div className="mt-6 rounded-xl border border-leaf-100 bg-leaf-50 p-4 text-sm text-leaf-700">{status}</div>}

      <div className="mt-8 card overflow-hidden">
        <div className="flex items-center justify-between border-b p-6">
          <div>
            <h2 className="text-xl font-bold">Pending review</h2>
            <p className="mt-1 text-xs text-slate-500">
              {pending.length} item{pending.length === 1 ? "" : "s"} waiting for publication
            </p>
          </div>
          {pending.length > 0 && (
            <button
              onClick={approveAll}
              disabled={busyId === "all"}
              className="rounded-xl bg-leaf-600 px-4 py-2 text-xs font-semibold text-white hover:bg-leaf-700 disabled:opacity-60"
            >
              {busyId === "all" ? "Approving..." : "Approve All"}
            </button>
          )}
        </div>
        <div className="divide-y">
          {pending.map((item) => (
            <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center" key={`${item.type}-${item.id}`}>
              <div>
                <p className="font-semibold">
                  {item.name} <span className="ml-1 rounded bg-slate-100 px-2 py-0.5 text-xs font-medium uppercase text-slate-500">{item.type}</span>
                </p>
                <p className="mt-1 text-xs text-slate-500">{item.description || "Awaiting verification"}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => review(item, "approve")}
                  disabled={busyId === `${item.type}-${item.id}`}
                  className="rounded-lg bg-leaf-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
                >
                  Approve
                </button>
                <button
                  onClick={() => review(item, "reject")}
                  disabled={busyId === `${item.type}-${item.id}`}
                  className="flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold"
                >
                  <X size={13} /> Reject
                </button>
              </div>
            </div>
          ))}
          {!pending.length && <p className="p-8 text-center text-sm text-slate-500">Nothing waiting for review right now.</p>}
        </div>
      </div>
    </div>
  );
}
