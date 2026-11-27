"use client";

import { PageHeader } from "@/components/ui/PageHeader";
import { RoomCard } from "@/components/ui/RoomCard";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { useHome } from "@/context/HomeContext";

export default function RoomsPage() {
  const { hydrated, rooms, settings } = useHome();

  if (!hydrated) return <PageSkeleton />;

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        title="Rooms"
        description="Climate and device status for each zone in the home."
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {rooms.map((room) => (
          <RoomCard
            key={room.id}
            room={room}
            temperatureUnit={settings.temperatureUnit}
            compact
          />
        ))}
      </div>
    </div>
  );
}
