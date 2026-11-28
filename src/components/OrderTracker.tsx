import { useEffect, useState } from "react";
import { CheckCircle2, Clock, Flame, PackageCheck, RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const URL = "https://sgzijotnawjzcewymovr.supabase.co";
const KEY = "sb_publishable_A-oEvmWuAKv6Qkg2nmWSfA_3UceDk8D";

const STEPS = [
  { id: "pending", label: "بانتظار التأكيد", icon: Clock },
  { id: "preparing", label: "قيد التحضير", icon: Flame },
  { id: "ready", label: "جاهز للاستلام", icon: PackageCheck },
  { id: "completed", label: "تم التسليم", icon: CheckCircle2 },
];

export function OrderTracker({ initialRef }: { initialRef?: string | null }) {
  const [refInput, setRefInput] = useState(initialRef || "");
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialRef) {
      setRefInput(initialRef);
      fetchStatus(initialRef);
    }
  }, [initialRef]);

  useEffect(() => {
    if (!order?.ref || order?.status === "completed") return;
    const t = setInterval(() => fetchStatus(order.ref), 6000);
    return () => clearInterval(t);
  }, [order]);

  const fetchStatus = async (code: string) => {
    const clean = code.replace("#", "").trim();
    if (!clean) return;
    setLoading(true);
    try {
      const res = await fetch(`${URL}/rest/v1/rpc/track_order`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: KEY, Authorization: `Bearer ${KEY}` },
        body: JSON.stringify({ p_ref: clean }),
      });
      if (res.ok) {
        const data = await res.json();
        const item = Array.isArray(data) ? data[0] : data;
        if (item) setOrder(item);
      }
    } catch {}
    setLoading(false);
  };

  const currentIdx = STEPS.findIndex((s) => s.id === (order?.status || "pending"));

  return (
    <div className="surface-card space-y-4 border-primary/30 p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-extrabold">متابعة حالة الطلب المباشرة</h3>
        {order?.ref && (
          <Button variant="ghost" size="sm" onClick={() => fetchStatus(order.ref)} className="gap-1.5 text-xs">
            <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />تحديث
          </Button>
        )}
      </div>

      <div className="flex gap-2">
        <Input value={refInput} onChange={(e) => setRefInput(e.target.value)} placeholder="أدخل رقم الطلب للمتابعة..." />
        <Button type="button" onClick={() => fetchStatus(refInput)} disabled={loading} className="gap-1.5">
          <Search className="size-4" />تتبع
        </Button>
      </div>

      {order && (
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between rounded-xl bg-secondary/60 px-3 py-2 text-xs font-bold">
            <span>طلب #{order.ref} • {order.customer_name}</span>
            <span className="text-primary">{STEPS[currentIdx]?.label || "قيد المتابعة"}</span>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const active = idx <= currentIdx;
              return (
                <div key={step.id} className={`flex flex-col items-center gap-1.5 rounded-xl p-2 text-xs font-bold transition-all ${active ? "bg-primary/15 text-primary" : "opacity-40"}`}>
                  <Icon className="size-5" />
                  <span className="leading-tight">{step.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
