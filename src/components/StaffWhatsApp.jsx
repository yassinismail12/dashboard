import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone } from "lucide-react";

// Egyptian mobile (01012345678) or international (201012345678) -> digits for wa.me. "" if invalid.
function toWaDigits(raw) {
  let d = String(raw || "").replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x660)).replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (/^01[0125]\d{8}$/.test(d)) d = "20" + d.slice(1);
  return /^\d{10,15}$/.test(d) ? d : "";
}

// Patient number: the "contact us on WhatsApp" link. Booking and handoff alerts go to it and to the extra numbers.
export default function StaffWhatsApp({ clientId, baseUrl }) {
  const [value, setValue] = useState("");
  const [status, setStatus] = useState("");
  const [extras, setExtras] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${baseUrl}/api/clients/${encodeURIComponent(clientId)}`, { credentials: "include" });
        const json = await res.json().catch(() => ({}));
        if (!cancelled && res.ok) {
          setValue(json.staffWhatsApp || "");
          setExtras((json.staffNumbers || []).filter((n) => toWaDigits(n) !== toWaDigits(json.staffWhatsApp)));
          setLoaded(true);
        }
      } catch {
        /* stays empty */
      }
    })();
    return () => { cancelled = true; };
  }, [clientId, baseUrl]);

  const digits = toWaDigits(value);
  const ok = (v) => v.trim() === "" || toWaDigits(v) !== "";
  const valid = ok(value);
  const allValid = valid && extras.every(ok);
  const change = (list) => { setExtras(list); setStatus(""); };

  const save = async () => {
    setStatus("Saving…");
    const more = [...new Set(extras.map(toWaDigits).filter((n) => n && n !== digits))];
    // Once a list exists, alerts go only to the list, so the patient number must be in it.
    const staffNumbers = more.length ? [...(digits ? [digits] : []), ...more] : [];
    try {
      const res = await fetch(`${baseUrl}/api/clients/${encodeURIComponent(clientId)}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ staffWhatsApp: digits, staffNumbers }),
      });
      if (!res.ok) throw new Error();
      setValue(digits);
      setExtras(more);
      setStatus("Saved");
    } catch {
      setStatus("Could not save. Try again.");
    }
  };

  return (
    <Card className="p-5">
      <CardHeader className="p-0 mb-3">
        <CardTitle className="flex items-center gap-3 text-slate-900">
          <Phone size={18} className="text-emerald-600" />
          <span className="text-lg font-medium">WhatsApp numbers</span>
        </CardTitle>
        <p className="text-sm text-slate-500 mt-1">
          The bot sends patients a link to the patient number when it can't answer. Booking and handoff alerts go to that number and to any extra numbers below.
        </p>
      </CardHeader>
      <CardContent className="p-0 space-y-2">
        <div className="text-sm font-medium text-slate-700">Patient number (reception)</div>
        <input
          value={value}
          onChange={(e) => { setValue(e.target.value); setStatus(""); }}
          placeholder="01012345678"
          className="border rounded-lg px-3 py-2 text-sm w-full"
          dir="ltr"
        />
        {!valid ? <div className="text-xs text-red-600">Enter a valid mobile number, like 01012345678.</div> : null}
        {digits ? <div className="text-xs text-slate-500">Customers will get: https://wa.me/{digits}</div> : null}
        <div className="text-sm font-medium text-slate-700 pt-2">Also send alerts to</div>
        {extras.map((n, i) => (
          <div key={i} className="flex gap-2">
            <input
              value={n}
              onChange={(e) => change(extras.map((x, j) => (j === i ? e.target.value : x)))}
              placeholder="01012345678"
              className={`border rounded-lg px-3 py-2 text-sm w-full ${ok(n) ? "" : "border-red-500"}`}
              dir="ltr"
              aria-label={`Alert number ${i + 1}`}
            />
            <Button size="sm" variant="outline" onClick={() => change(extras.filter((_, j) => j !== i))}>Remove</Button>
          </div>
        ))}
        {extras.length < 5 ? <Button size="sm" variant="outline" onClick={() => change([...extras, ""])}>Add number</Button> : null}
        <p className="text-xs text-slate-500">The bot does not reply to WhatsApp messages sent from any of these numbers, because it treats them as your staff.</p>
        <div className="flex items-center gap-3">
          <Button size="sm" onClick={save} disabled={!loaded || !allValid}>Save</Button>
          {status ? <span className="text-xs text-slate-600">{status}</span> : null}
        </div>
      </CardContent>
    </Card>
  );
}
