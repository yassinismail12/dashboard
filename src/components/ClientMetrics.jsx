import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart3 } from "lucide-react";

const COLUMNS = [
  ["conversations", "Conversations"],
  ["replies", "Bot replies"],
  ["bookings", "Bookings"],
  ["cancelled", "Cancelled"],
  ["leads", "Leads"],
  ["orders", "Orders"],
  ["comments", "Comment replies"],
  ["unanswered", "Unanswered"],
];

// What each client used over a period, for the admin.
export default function ClientMetrics({ baseUrl }) {
  const [days, setDays] = useState(30);
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let off = false;
    setRows(null);
    setError("");
    fetch(`${baseUrl}/api/admin/client-metrics?days=${days}`, { credentials: "include" })
      .then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.ok) throw new Error(j.error || "Could not load usage");
        if (!off) setRows(j.clients);
      })
      .catch((e) => !off && setError(e.message));
    return () => { off = true; };
  }, [baseUrl, days]);

  return (
    <Card className="p-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <BarChart3 size={18} className="text-blue-600" />
          <h2 className="text-lg font-medium text-slate-900">Usage by client</h2>
        </div>
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="px-3 py-1 text-sm" aria-label="Period">
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={60}>Last 60 days</option>
        </select>
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : !rows ? (
        <p className="text-sm text-slate-500">Loading...</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <Table className="whitespace-nowrap">
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead>Client</TableHead>
                {COLUMNS.map(([key, label]) => <TableHead key={key} className="text-right">{label}</TableHead>)}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length ? rows.map((r) => (
                <TableRow key={r.clientId}>
                  <TableCell className="font-medium">{r.name}</TableCell>
                  {COLUMNS.map(([key]) => <TableCell key={key} className="text-right tabular-nums">{(r[key] || 0).toLocaleString()}</TableCell>)}
                </TableRow>
              )) : (
                <TableRow><TableCell colSpan={COLUMNS.length + 1} className="text-center text-slate-500 py-6">No clients found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </Card>
  );
}
