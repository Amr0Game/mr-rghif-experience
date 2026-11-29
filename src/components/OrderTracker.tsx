
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Flame,
  PackageCheck,
  RefreshCw,
  Search,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabaseRpc } from "@/lib/supabase";

type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "completed"
  | "cancelled";

interface TrackOrderResult {
  order_ref: string;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
}

interface OrderTrackerProps {
  initialToken?: string | null;
}

const STEPS: {
  id: OrderStatus;
  label: string;
  icon: typeof Clock;
}[] = [
  { id: "pending", label: "بانتظار التأكيد", icon: Clock },
  { id: "confirmed", label: "تم تأكيد الطلب", icon: CheckCircle2 },
  { id: "preparing", label: "قيد التحضير", icon: Flame },
  { id: "ready", label: "جاهز للاستلام", icon: PackageCheck },
  { id: "completed", label: "تم التسليم", icon: CheckCircle2 },
];

const TERMINAL_STATUSES: OrderStatus[] = ["completed", "cancelled"];

function getStatusLabel(status: OrderStatus): string {
  if (status === "cancelled") return "تم إلغاء الطلب";

  return (
    STEPS.find((step) => step.id === status)?.label ??
    "قيد المتابعة"
  );
}

function isValidTrackingToken(token: string): boolean {
  return token.length >= 40 && token.length <= 100;
}

export function OrderTracker({
  initialToken,
}: OrderTrackerProps) {
  const [tokenInput, setTokenInput] = useState(initialToken ?? "");
  const [activeToken, setActiveToken] = useState(initialToken?.trim() ?? "");
  const [order, setOrder] = useState<TrackOrderResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestSequence = useRef(0);
  const inFlight = useRef(false);

  const fetchStatus = useCallback(async (token: string) => {
    const cleanToken = token.trim();

    if (!isValidTrackingToken(cleanToken)) {
      setError("رمز التتبّع غير صالح. تحقق من الرمز وحاول مرة أخرى.");
      setOrder(null);
      return;
    }

    if (inFlight.current) return;

    inFlight.current = true;
    const currentRequest = ++requestSequence.current;

    setLoading(true);
    setError(null);

    try {
      const result = await supabaseRpc<TrackOrderResult>(
        "track_order",
        {
          p_tracking_token: cleanToken,
        },
      );

      if (currentRequest !== requestSequence.current) return;

      if (
        !result ||
        typeof result !== "object" ||
        typeof result.order_ref !== "string" ||
        typeof result.status !== "string"
      ) {
        throw new Error("استجابة التتبّع غير مكتملة.");
      }

      const allowedStatuses: OrderStatus[] = [
        "pending",
        "confirmed",
        "preparing",
        "ready",
        "completed",
        "cancelled",
      ];

      if (!allowedStatuses.includes(result.status as OrderStatus)) {
        throw new Error("حالة الطلب المستلمة غير معروفة.");
      }

      setOrder({
        ...result,
        status: result.status as OrderStatus,
      });
    } catch (err) {
      if (currentRequest !== requestSequence.current) return;

      setOrder(null);

      const message =
        err instanceof Error ? err.message : "";

      if (
        message.includes("order_not_found") ||
        message.includes("invalid_tracking_token")
      ) {
        setError("لم نعثر على طلب بهذا الرمز. تأكد من رمز التتبّع.");
      } else {
        setError(
          "تعذر جلب حالة الطلب حالياً. تحقق من الاتصال وحاول مجدداً.",
        );
      }
    } finally {
      if (currentRequest === requestSequence.current) {
        setLoading(false);
      }

      inFlight.current = false;
    }
  }, []);

  useEffect(() => {
    const cleanToken = initialToken?.trim() ?? "";

    if (!cleanToken) return;

    setTokenInput(cleanToken);
    setActiveToken(cleanToken);
  }, [initialToken]);

  useEffect(() => {
    if (!activeToken) return;

    void fetchStatus(activeToken);
  }, [activeToken, fetchStatus]);

  useEffect(() => {
    if (!activeToken || !order) return;

    if (TERMINAL_STATUSES.includes(order.status)) return;

    const intervalId = window.setInterval(() => {
      void fetchStatus(activeToken);
    }, 10000);

    return () => window.clearInterval(intervalId);
  }, [activeToken, order, fetchStatus]);

  const handleTrack = () => {
    const cleanToken = tokenInput.trim();

    if (!isValidTrackingToken(cleanToken)) {
      setError("أدخل رمز التتبّع الصحيح.");
      setOrder(null);
      return;
    }

    setError(null);
    setOrder(null);
    setActiveToken(cleanToken);
  };

  const currentIndex = order
    ? STEPS.findIndex((step) => step.id === order.status)
    : -1;

  const isCancelled = order?.status === "cancelled";

  return (
    <section
      className="surface-card w-full space-y-4 border border-primary/30 p-5"
      dir="rtl"
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-extrabold">
          متابعة حالة الطلب
        </h3>

        {order && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={loading}
            onClick={() => void fetchStatus(activeToken)}
            className="gap-1.5 text-xs"
          >
            <RefreshCw
              className={`size-3.5 ${
                loading ? "animate-spin" : ""
              }`}
            />
            تحديث
          </Button>
        )}
      </div>

      <div className="flex gap-2">
        <Input
          value={tokenInput}
          onChange={(event) => setTokenInput(event.target.value)}
          placeholder="أدخل رمز التتبّع الخاص بطلبك..."
          dir="ltr"
          autoComplete="off"
          maxLength={100}
          disabled={loading}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              handleTrack();
            }
          }}
        />

        <Button
          type="button"
          onClick={handleTrack}
          disabled={loading}
          className="shrink-0 gap-1.5"
        >
          {loading ? (
            <RefreshCw className="size-4 animate-spin" />
          ) : (
            <Search className="size-4" />
          )}
          تتبّع
        </Button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm font-semibold text-destructive"
        >
          {error}
        </div>
      )}

      {order && (
        <div className="space-y-4 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-secondary/60 px-3 py-3 text-xs font-bold">
            <span>
              رقم الطلب: #{order.order_ref}
            </span>

            <span
              className={
                isCancelled
                  ? "text-destructive"
                  : "text-primary"
              }
            >
              {getStatusLabel(order.status)}
            </span>
          </div>

          {isCancelled ? (
            <div className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm font-bold text-destructive">
              <XCircle className="size-6 shrink-0" />
              <span>
                نأسف، تم إلغاء هذا الطلب. يرجى التواصل مع المطعم
                للاستفسار.
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 text-center sm:grid-cols-5">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                const active = index <= currentIndex;

                return (
                  <div
                    key={step.id}
                    className={`flex flex-col items-center gap-2 rounded-xl p-3 text-xs font-bold transition-colors ${
                      active
                        ? "bg-primary/15 text-primary"
                        : "bg-secondary/40 opacity-50"
                    }`}
                  >
                    <Icon className="size-5" />

                    <span className="leading-tight">
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {order.updated_at && (
            <p className="text-center text-xs text-muted-foreground">
              آخر تحديث:{" "}
              {new Date(order.updated_at).toLocaleString("ar-SA", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
          )}
        </div>
      )}

      {!order && !error && !loading && (
        <p className="text-center text-sm text-muted-foreground">
          أدخل رمز التتبّع لمعرفة آخر حالة لطلبك.
        </p>
      )}
    </section>
  );
}
