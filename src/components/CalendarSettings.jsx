import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CalendarDays } from "lucide-react";

const RETURNED = {
  connected: "Google Calendar connected. Now choose your calendar and save.",
  cancelled: "Connection cancelled.",
  missing_permission: "Please allow all the calendar permissions, then try again.",
  failed: "Could not connect. Try again.",
};

// Where this clinic's bookings go: the dashboard only, or also Google Calendar.
export default function CalendarSettings({ clientId, baseUrl }) {
  const [info, setInfo] = useState(null);
  const [calendars, setCalendars] = useState([]);
  const [staff, setStaff] = useState([]);
  const [mode, setMode] = useState("clinic");
  const [clinicId, setClinicId] = useState("");
  const [perStaff, setPerStaff] = useState({});
  const [message, setMessage] = useState(RETURNED[new URLSearchParams(window.location.search).get("calendar")] || "");

  const q = `clientId=${encodeURIComponent(clientId)}`;
  const get = async (path) => {
    const res = await fetch(`${baseUrl}${path}`, { credentials: "include" });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || "Request failed");
    return json;
  };
  const send = async (method, path, body) => {
    const res = await fetch(`${baseUrl}${path}`, { method, credentials: "include", headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || "Request failed");
  };

  const load = async () => {
    try {
      const s = await get(`/api/calendar/status?${q}`);
      setInfo(s);
      setMode(s.mode);
      setClinicId(s.clinicCalendarId);
      setPerStaff(s.staffCalendars);
      if (s.connected) {
        const [c, st] = await Promise.all([get(`/api/calendar/calendars?${q}`), get(`/api/staff?${q}`)]);
        setCalendars(c.calendars || []);
        setStaff((st.staff || []).filter((x) => x.active));
      }
    } catch (e) {
      setMessage(e.message);
    }
  };
  useEffect(() => { load(); }, [clientId]);

  const act = async (fn, done) => {
    try {
      await fn();
      setMessage(done);
      await load();
    } catch (e) {
      setMessage(e.message);
    }
  };

  if (!info || (!info.configured && info.system === "basic")) return null;

  const picker = (value, onChange) => (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="border rounded-lg px-3 py-2 text-sm w-full">
      <option value="">Choose a calendar</option>
      {calendars.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
    </select>
  );

  return (
    <Card className="p-5">
      <CardHeader className="p-0 mb-3">
        <CardTitle className="flex items-center gap-3 text-slate-900">
          <CalendarDays size={18} className="text-blue-600" />
          <span className="text-lg font-medium">Google Calendar</span>
        </CardTitle>
        <p className="text-sm text-slate-500 mt-1">
          {info.system === "google"
            ? "On. The bot only offers times that are free in your calendar, and adds each booking to it."
            : "Off. Bookings are saved here and sent to your WhatsApp."}
        </p>
      </CardHeader>
      <CardContent className="p-0 space-y-3">
        {info.system !== "basic" && info.status !== "ok" ? (
          <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
            {info.status === "expired" ? "Your Google connection has expired. Connect again." : "The calendar could not be reached."} Patients are told their time is not confirmed and are passed to your team. {info.lastError}
          </div>
        ) : null}
        {info.needsAttention > 0 ? (
          <div className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
            {info.needsAttention} booking(s) need checking in your calendar. They are marked on the Bookings tab.
          </div>
        ) : null}

        {info.connected ? (
          <>
            <div className="flex flex-wrap gap-4 text-sm">
              <label className="flex items-center gap-2"><input type="radio" checked={mode === "clinic"} onChange={() => setMode("clinic")} /> One calendar for the clinic</label>
              <label className="flex items-center gap-2"><input type="radio" checked={mode === "per_staff"} onChange={() => setMode("per_staff")} /> One calendar per doctor</label>
            </div>
            {mode === "clinic" ? (
              <>
                {picker(clinicId, setClinicId)}
                <p className="text-xs text-slate-500">Any busy event in this calendar blocks that time for every doctor.</p>
              </>
            ) : (
              staff.map((s) => (
                <div key={s._id} className="space-y-1">
                  <div className="text-xs text-slate-600">{s.name}</div>
                  {picker(perStaff[s._id] || "", (v) => setPerStaff((p) => ({ ...p, [s._id]: v })))}
                </div>
              ))
            )}
          </>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          {info.configured ? (
            <Button size="sm" variant={info.connected ? "outline" : "default"} onClick={() => { window.location.href = `${baseUrl}/api/calendar/connect?${q}`; }}>
              {info.connected ? "Reconnect Google" : "Connect Google Calendar"}
            </Button>
          ) : null}
          {info.connected ? (
            <Button size="sm" onClick={() => act(() => send("PUT", "/api/calendar/settings", { clientId, system: "google", mode, clinicCalendarId: clinicId, staffCalendars: perStaff }), "Saved. Google Calendar is on.")}>Save and turn on</Button>
          ) : null}
          {info.system === "google" ? (
            <Button size="sm" variant="outline" onClick={() => act(() => send("PUT", "/api/calendar/settings", { clientId, system: "basic" }), "Google Calendar is off.")}>Turn off</Button>
          ) : null}
          {info.connected ? (
            <Button size="sm" variant="outline" onClick={() => { if (window.confirm("Disconnect Google Calendar? Bookings will only be saved here.")) act(() => send("DELETE", `/api/calendar?${q}`), "Disconnected."); }}>Disconnect</Button>
          ) : null}
        </div>
        {message ? <div className="text-xs text-slate-600">{message}</div> : null}
      </CardContent>
    </Card>
  );
}
