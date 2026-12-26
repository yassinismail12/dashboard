import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircleReply } from "lucide-react";

const PLATFORM = { facebook: "Facebook", instagram: "Instagram" };

// What the assistant answered to comments on the business's posts (last 30 days).
export default function CommentReplies({ clientId, baseUrl }) {
  const [data, setData] = useState({ count: 0, recent: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${baseUrl}/api/engagement/comment-replies?clientId=${encodeURIComponent(clientId)}`, { credentials: "include" });
        const json = await res.json().catch(() => ({}));
        if (!cancelled && res.ok && json.ok) setData({ count: json.count || 0, recent: json.recent || [] });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [clientId, baseUrl]);

  return (
    <Card className="p-5">
      <CardHeader className="p-0 mb-3">
        <CardTitle className="flex items-center gap-3 text-slate-900">
          <MessageCircleReply size={18} className="text-blue-600" />
          <span className="text-lg font-medium">Comment replies</span>
        </CardTitle>
        <p className="text-sm text-slate-500 mt-1">
          {loading ? "Loading…" : `${data.count} in the last 30 days. Each one answers a question left on one of your posts, by private message.`}
        </p>
      </CardHeader>
      <CardContent className="p-0">
        {!loading && data.recent.length === 0 ? (
          <p className="text-sm text-slate-500 py-3">No comment replies yet.</p>
        ) : (
          <div className="divide-y rounded-lg border">
            {data.recent.map((r, i) => (
              <div key={i} className="p-3 text-sm">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span>{PLATFORM[r.platform] || r.platform}</span>
                  <span>{new Date(r.at).toLocaleString()}</span>
                </div>
                <p className="mt-1 text-slate-900">
                  <span className="font-medium">Comment:</span> {r.comment}
                </p>
                <p className="mt-1 text-slate-600">
                  <span className="font-medium">Reply:</span> {r.reply}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
