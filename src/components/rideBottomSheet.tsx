import type { LocationPoint, SelectionMode } from "../types/map";

type RideBottomSheetProps = {
  pickup: LocationPoint | null;
  destination: LocationPoint | null;
  distance: number | null;
  duration: number | null;
  onChangeSelectionMode: (mode: SelectionMode) => void;
};

const formatLocation = (location: LocationPoint | null) => {
  if (!location) return "";

  return `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`;
};

export function RideBottomSheet({
  pickup,
  destination,
  distance,
  duration,
  onChangeSelectionMode,
}: RideBottomSheetProps) {
  return (
    <section className="bottom-sheet">
      <h1>Where to?</h1>

      <input
        readOnly
        placeholder="Pickup location"
        value={formatLocation(pickup)}
        onClick={() => onChangeSelectionMode("pickup")}
      />

      <input
        readOnly
        placeholder="Destination"
        value={formatLocation(destination)}
        onClick={() => onChangeSelectionMode("destination")}
      />

      {distance && <div>Distance: {(distance / 1000).toFixed(1)} km</div>}

      {duration && <div>ETA: {Math.ceil(duration / 60)} min</div>}
    </section>
  );
}
