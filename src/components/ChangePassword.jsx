import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const EMPTY = { currentPassword: "", newPassword: "", repeat: "" };

export default function ChangePassword({ baseUrl, onClose }) {
  const [form, setForm] = useState(EMPTY);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    if (form.newPassword.length < 8) return setMessage("The new password needs at least 8 characters.");
    if (form.newPassword !== form.repeat) return setMessage("The two new passwords don't match.");
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch(`${baseUrl}/api/change-password`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: form.currentPassword, newPassword: form.newPassword }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw new Error(json.error || "Could not change the password");
      setForm(EMPTY);
      setMessage("Password changed.");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  const field = (key, label, autoComplete) => (
    <Input type="password" placeholder={label} aria-label={label} autoComplete={autoComplete} value={form[key]}
      onChange={(e) => { setForm({ ...form, [key]: e.target.value }); setMessage(""); }} />
  );

  return (
    <Card className="p-5">
      <h2 className="text-lg font-medium text-slate-900 mb-3">Change password</h2>
      <form onSubmit={save} className="space-y-2 max-w-sm">
        {field("currentPassword", "Current password", "current-password")}
        {field("newPassword", "New password (8 characters or more)", "new-password")}
        {field("repeat", "Repeat new password", "new-password")}
        <div className="flex items-center gap-3">
          <Button size="sm" type="submit" disabled={saving || !form.currentPassword || !form.newPassword}>{saving ? "Saving..." : "Save"}</Button>
          <Button size="sm" type="button" variant="outline" onClick={onClose}>Close</Button>
          {message ? <span className="text-xs text-slate-600">{message}</span> : null}
        </div>
      </form>
    </Card>
  );
}
