import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";

// The Google review link customers get after a good visit.
export default function ReviewLink({ clientId, baseUrl }) {
  const [url, setUrl] = useState("");
  const [saved, setSaved] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${baseUrl}/api/clients/${encodeURIComponent(clientId)}`, { credentials: "include" });
        const json = await res.json().catch(() => ({}));
        if (!cancelled && res.ok) {
          setUrl(json.googleReviewUrl || "");
          setSaved(json.googleReviewUrl || "");
        }
      } catch {
        /* the field just stays empty */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [clientId, baseUrl]);

  const valid = url === "" || /^https:\/\/\S+$/.test(url.trim());

  const save = async () => {
    setStatus("Saving…");
    try {
      const res = await fetch(`${baseUrl}/api/clients/${encodeURIComponent(clientId)}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ googleReviewUrl: url.trim() }),
      });
      if (!res.ok) throw new Error();
      setSaved(url.trim());
      setStatus("Saved");
    } catch {
      setStatus("Could not save. Try again.");
    }
  };

  return (
    <Card className="p-5">
      <CardHeader className="p-0 mb-3">
        <CardTitle className="flex items-center gap-3 text-slate-900">
          <Star size={18} className="text-amber-500" />
          <span className="text-lg font-medium">Google reviews after a visit</span>
        </CardTitle>
        <p className="text-sm text-slate-500 mt-1">
          After an appointment, customers are asked how it went. Happy customers get this link to review you on Google. Unhappy ones are not sent the link, and your team is alerted privately instead.
        </p>
      </CardHeader>
      <CardContent className="p-0 space-y-3">
        <label className="block text-sm text-slate-600">
          Your Google review link
          <input
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setStatus("");
            }}
            placeholder="https://g.page/r/..."
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
            inputMode="url"
          />
        </label>
        <p className="text-xs text-slate-500">
          Find it in Google Business Profile: open your business, choose "Ask for reviews", and copy the link.
        </p>
        <div className="flex items-center gap-3">
          <Button onClick={save} disabled={!valid || url.trim() === saved}>Save</Button>
          {!valid ? <span className="text-sm text-red-600">The link must start with https://</span> : <span className="text-sm text-slate-500">{status}</span>}
        </div>
      </CardContent>
    </Card>
  );
}
