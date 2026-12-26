import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { QrCode } from "lucide-react";

// Links that open a chat with the assistant, as QR codes to print for the front desk, tables or posters.
function buildLinks(client, firstMessage) {
  const links = [];
  const wa = String(client?.whatsappDisplayPhone || "").replace(/\D/g, "");
  if (wa) links.push({ key: "whatsapp", label: "WhatsApp", url: `https://wa.me/${wa}?text=${encodeURIComponent(firstMessage)}` });
  if (client?.pageId) links.push({ key: "messenger", label: "Messenger", url: `https://m.me/${client.pageId}` });
  if (client?.igUsername) links.push({ key: "instagram", label: "Instagram", url: `https://ig.me/m/${client.igUsername}` });
  return links;
}

function QrCard({ link }) {
  const [src, setSrc] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(link.url, { width: 512, margin: 2 }).then((d) => {
      if (!cancelled) setSrc(d);
    });
    return () => {
      cancelled = true;
    };
  }, [link.url]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked: the link is shown below anyway */
    }
  };

  return (
    <div className="rounded-xl border p-3 flex flex-col items-center gap-2 bg-white">
      <div className="text-sm font-medium text-slate-900">{link.label}</div>
      {src ? <img src={src} alt={`${link.label} QR code`} className="w-40 h-40" /> : <div className="w-40 h-40 bg-slate-100 rounded" />}
      <div className="text-xs text-slate-500 break-all text-center">{link.url}</div>
      <div className="flex gap-2">
        <Button size="sm" variant="secondary" onClick={copy}>{copied ? "Copied" : "Copy link"}</Button>
        {src ? (
          <a href={src} download={`${link.key}-qr.png`}>
            <Button size="sm">Download</Button>
          </a>
        ) : null}
      </div>
    </div>
  );
}

export default function QrKit({ clientId, baseUrl }) {
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [firstMessage, setFirstMessage] = useState("Hello, I have a question");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${baseUrl}/api/clients/${encodeURIComponent(clientId)}`, { credentials: "include" });
        const json = await res.json().catch(() => ({}));
        if (!cancelled && res.ok) setClient(json);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [clientId, baseUrl]);

  const links = buildLinks(client, firstMessage);

  return (
    <Card className="p-5">
      <CardHeader className="p-0 mb-3">
        <CardTitle className="flex items-center gap-3 text-slate-900">
          <QrCode size={18} className="text-blue-600" />
          <span className="text-lg font-medium">QR codes for your customers</span>
        </CardTitle>
        <p className="text-sm text-slate-500 mt-1">
          Print these and put them at your front desk, on tables or on posters. A customer scans one and is chatting with your assistant in seconds.
        </p>
      </CardHeader>
      <CardContent className="p-0 space-y-3">
        {links.some((l) => l.key === "whatsapp") && (
          <label className="block text-sm text-slate-600">
            First WhatsApp message the customer sends
            <input
              value={firstMessage}
              onChange={(e) => setFirstMessage(e.target.value)}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
              maxLength={120}
            />
          </label>
        )}
        {loading ? (
          <p className="text-sm text-slate-500">Loading…</p>
        ) : links.length === 0 ? (
          <p className="text-sm text-slate-500">Connect a channel first, then your QR codes will appear here.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {links.map((l) => (
              <QrCard key={l.key} link={l} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
