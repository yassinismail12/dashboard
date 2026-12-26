import { Card } from "@/components/ui/card";

// One look for every number card on the client and admin overviews.
export default function Stat({ icon, label, value, hint, children }) {
  const Icon = icon;
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
        <Icon size={16} className="text-blue-600 shrink-0" />
        {label}
      </div>
      <div className="mt-2 text-2xl sm:text-3xl font-semibold tabular-nums text-slate-900">{value}</div>
      {hint ? <p className="mt-1 text-sm text-slate-500">{hint}</p> : null}
      {children}
    </Card>
  );
}
