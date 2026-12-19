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

// The WhatsApp number behind the "contact us on WhatsApp" link the bot sends.
export default function StaffWhatsApp({ clientId, baseUrl }) {
  const [value, setValue] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${baseUrl}/api/clients/${encodeURIComponent(clientId)}`, { credentials: "include" });
        const json = await res.json().catch(() => ({}));
        if (!cancelled && res.ok) setValue(json.staffWhatsApp || "");
      } catch {
        /* stays empty */
      }
    })();
    return () => { cancelled = true; };
  }, [clientId, baseUrl]);

  const digits = toWaDigits(value);
  const valid = value.trim() === "" || digits !== "";

  const save = async () => {
    setStatus("Saving…");
    try {
      const res = await fetch(`${baseUrl}/api/clients/${encodeURIComponent(clientId)}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ staffWhatsApp: digits }),
      });
      if (!res.ok) throw new Error();
      setValue(digits);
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
          <span className="text-lg font-medium">Your WhatsApp number for customers</span>
        </CardTitle>
        <p className="text-sm text-slate-500 mt-1">
          When the bot doesn't know an answer, it sends customers a link to chat with you on this number. Without it, the bot only says "contact us on WhatsApp" with no link.
        </p>
      </CardHeader>
      <CardContent className="p-0 space-y-2">
        <input
          value={value}
          onChange={(e) => { setValue(e.target.value); setStatus(""); }}
          placeholder="01012345678"
          className="border rounded-lg px-3 py-2 text-sm w-full"
          dir="ltr"
        />
        {!valid ? <div className="text-xs text-red-600">Enter a valid mobile number, like 01012345678.</div> : null}
        {digits ? <div className="text-xs text-slate-500">Customers will get: https://wa.me/{digits}</div> : null}
        <div className="flex items-center gap-3">
          <Button size="sm" onClick={save} disabled={!valid}>Save</Button>
          {status ? <span className="text-xs text-slate-600">{status}</span> : null}
        </div>
      </CardContent>
    </Card>
  );
}
