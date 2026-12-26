import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Loader2, RefreshCw } from "lucide-react";

const KIND = {
  human_handoff: "Passed to a human",
  price_guard: "Price corrected",
  time_guard: "Time corrected",
  calendar_error: "Calendar problem",
};

// Admin-only: every time a bot struggled, so the answer can be added to that client's knowledge.
export default function FailureList({ baseUrl }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setError("");
      const res = await fetch(`${baseUrl}/api/admin/failures`, { credentials: "include" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Failed to load");
      setItems(data.items || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const resolve = async (id) => {
    setItems((prev) => prev.filter((i) => i._id !== id));
    await fetch(`${baseUrl}/api/admin/failures/${id}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ resolved: true }),
    }).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <AlertTriangle className="h-4 w-4" /> Failure list ({items.length} open)
        </CardTitle>
        <Button variant="outline" size="sm" onClick={load}><RefreshCw className="h-4 w-4 mr-1" /> Refresh</Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {error ? <div className="text-sm text-red-600">{error}</div> : null}
        {!loading && !items.length && !error ? (
          <div className="text-sm text-slate-500">Nothing to fix. Items appear here when a bot hands a customer to a human or the code corrects a reply.</div>
        ) : null}
        {items.map((i) => (
          <div key={i._id} className="border rounded-lg p-3 text-sm space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span><b>{i.clientName}</b> · {i.channel} · {KIND[i.kind] || i.kind} · {new Date(i.createdAt).toLocaleString()}</span>
              <Button size="sm" variant="outline" onClick={() => resolve(i._id)}>Done</Button>
            </div>
            {i.customerId ? (
              <div className="text-xs">
                <span className="text-slate-500">Who:</span>{" "}
                {i.channel === "whatsapp" ? (
                  <a className="text-emerald-700 underline" href={`https://wa.me/${i.customerId}`} target="_blank" rel="noreferrer">+{i.customerId}</a>
                ) : (
                  <span>{i.channel} user {i.customerId}</span>
                )}
              </div>
            ) : null}
            <div><span className="text-slate-500">Customer wrote:</span> {i.question}</div>
            <div><span className="text-slate-500">Bot:</span> {i.reply}</div>
            {i.detail ? <div className="text-xs text-amber-700">{i.detail}</div> : null}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
