import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Printer } from "lucide-react";
import { VehicleKartu } from "@/components/vehicle-kartu";
import { Button } from "@/components/ui/button";
import { getVehicleStats, useFleetStore } from "@/lib/store";

export const Route = createFileRoute("/kartu/$id")({ component: KartuUnitPage });

function KartuUnitPage() {
  const { id } = Route.useParams();
  const vehicles = useFleetStore((s) => s.vehicles);
  const usages = useFleetStore((s) => s.usages);
  const vehicle = vehicles.find((v) => v.id === id);

  if (!vehicle) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h2 className="text-xl font-semibold">Kartu tidak ditemukan</h2>
        <Button asChild variant="accent" className="mt-4">
          <Link to="/kendaraan">Ke daftar kendaraan</Link>
        </Button>
      </div>
    );
  }

  const stats = getVehicleStats(vehicle, usages);

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div className="no-print flex flex-wrap items-center gap-2">
        <Button asChild variant="outline" size="sm">
          <Link to="/kendaraan/$id" params={{ id }}>
            <ArrowLeft className="size-4" />
            Kembali
          </Link>
        </Button>
        <Button variant="accent" size="sm" onClick={() => window.print()}>
          <Printer className="size-4" />
          Cetak / PDF
        </Button>
      </div>
      <VehicleKartu vehicle={stats} usages={usages} />
    </div>
  );
}
