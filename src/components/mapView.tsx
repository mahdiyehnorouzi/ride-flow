import type { RefObject } from "react";

type MapViewProps = {
  mapContainerRef: RefObject<HTMLDivElement | null>;
};

export function MapView({ mapContainerRef }: MapViewProps) {
  return <div ref={mapContainerRef} className="map" />;
}