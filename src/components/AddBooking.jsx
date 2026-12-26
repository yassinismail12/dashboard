import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });

// Phone and walk-in bookings, so the bot never offers a time that is already taken.
export default function AddBooking({ clientId, baseUrl, onAdded }) {
  const [staff, setStaff] = useState([]);
  const [form, setForm] = useState({ staffId: "", date: today(), time: "", name: "", phone: "" });
  const [times, setTimes] = useState(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [version, setVersion] = useState(0);
  const q = `clientId=${encodeURIComponent(clientId)}`;
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  useEffect(() => {
    fetch(`${baseUrl}/api/staff?${q}`, { credentials: "include" })
      .then((r) => r.json())
      .then((j) => {
        const active = (j.staff || []).filter((s) => s.active);
        setStaff(active);
        if (active[0]) set({ staffId: active[0]._id });
      })
      .catch(() => setMessage("Could not load doctors"));
  }, [clientId]);

  useEffect(() => {
    if (!form.staffId || !form.date) return;
    let off = false;
    setTimes(null);
    set({ time: "" });
    fetch(`${baseUrl}/api/appointments/slots?${q}&date=${form.date}&staffId=${form.staffId}`, { credentials: "include" })
      .then((r) => r.json())
      .then((j) => {
        if (off) return;
        setTimes(j.times || []);
        if (!j.ok) setMessage(j.error || "Could not load times");
      })
      .catch(() => !off && setTimes([]));
    return () => { off = true; };
  }, [form.staffId, form.date, version]);

  const save = async () => {
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch(`${baseUrl}/api/appointments?${q}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId, ...form }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw new Error(json.error || "Could not add the booking");
      set({ name: "", phone: "" });
      setMessage("Booking added.");
      setVersion((v) => v + 1);
      onAdded();
    } catch (e) {
      setMessage(e.message);
    } finally {
      setSaving(false);
    }
  };

  const select = "border rounded-lg px-3 py-2 text-sm w-full";
  return (
    <div className="border rounded-lg p-3 mb-4 space-y-2 bg-slate-50">
      {staff.length === 0 ? <p className="text-sm text-slate-500">Add a doctor first, in Settings under Staff &amp; Hours.</p> : null}
      <div className="grid gap-2 md:grid-cols-3">
        <select className={select} value={form.staffId} onChange={(e) => set({ staffId: e.target.value })} aria-label="Doctor">
          {staff.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
        </select>
        <Input type="date" min={today()} value={form.date} onChange={(e) => set({ date: e.target.value })} aria-label="Date" />
        <select className={select} value={form.time} onChange={(e) => set({ time: e.target.value })} aria-label="Time">
          <option value="">{times === null ? "Loading times..." : times.length ? "Choose a time" : "No free times"}</option>
          {(times || []).map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <Input placeholder="Patient name" value={form.name} onChange={(e) => set({ name: e.target.value })} />
        <Input placeholder="Mobile (optional)" dir="ltr" value={form.phone} onChange={(e) => set({ phone: e.target.value })} />
      </div>
      <p className="text-xs text-slate-500">With a mobile number, the patient also gets the appointment reminder.</p>
      <div className="flex items-center gap-3">
        <Button size="sm" onClick={save} disabled={saving || !form.time || !form.name.trim()}>{saving ? "Saving..." : "Save booking"}</Button>
        {message ? <span className="text-xs text-slate-600">{message}</span> : null}
      </div>
    </div>
  );
}
