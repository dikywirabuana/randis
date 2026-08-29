import { Link } from "@tanstack/react-router";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function RevisiLink({
  usageId,
  className,
}: {
  usageId: string;
  className?: string;
}) {
  return (
    <Button asChild size="sm" variant="outline" className={cn("h-8", className)}>
      <Link to="/input" search={{ usageId }}>
        <Pencil className="size-3.5" />
        Revisi
      </Link>
    </Button>
  );
}
