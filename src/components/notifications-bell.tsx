import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { listMyNotifications } from "@/lib/server/access.fns";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function NotificationsBell({
  unreadHint,
  onUnread,
}: {
  unreadHint?: number;
  onUnread?: (n: number) => void;
}) {
  const [unread, setUnread] = useState(unreadHint ?? 0);

  const load = useCallback(async () => {
    try {
      const list = await listMyNotifications();
      const n = list.filter((x) => !x.isRead).length;
      setUnread(n);
      onUnread?.(n);
    } catch {
      /* ignore while pending / offline */
    }
  }, [onUnread]);

  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), 90_000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    if (typeof unreadHint === "number") setUnread(unreadHint);
  }, [unreadHint]);

  return (
    <Button asChild variant="ghost" size="icon-sm" className="relative" aria-label="Notifikasi">
      <Link to="/notifikasi">
        <Bell className="size-4" />
        <span
          className={cn(
            "absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white",
            unread > 0 ? "bg-danger" : "hidden",
          )}
        >
          {unread > 9 ? "9+" : unread}
        </span>
      </Link>
    </Button>
  );
}
