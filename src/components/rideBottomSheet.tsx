import { useEffect, useState } from "react";
import type {
  LocationPoint,
  LocationSuggestion,
  SelectionMode,
} from "../types/map";
import { searchLocations } from "../services/geocodingService";

type RideBottomSheetProps = {
  pickup: LocationPoint | null;
  destination: LocationPoint | null;
  distance: number | null;
  duration: number | null;
  onChangeSelectionMode: (mode: SelectionMode) => void;
  onSelectLocation: (
    mode: SelectionMode,
    suggestion: LocationSuggestion,
  ) => void;
  isRouteLoading: boolean;
  routeError: string;
};

const getLocationValue = (location: LocationPoint | null) => {
  if (!location) return "";

  return (
    location.address || `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`
  );
};

export function RideBottomSheet({
  pickup,
  destination,
  distance,
  duration,
  onChangeSelectionMode,
  onSelectLocation,
  isRouteLoading,
  routeError,
}: RideBottomSheetProps) {
  const [activeInput, setActiveInput] = useState<SelectionMode>("pickup");

  const [pickupQuery, setPickupQuery] = useState("");
  const [destinationQuery, setDestinationQuery] = useState("");

  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);

  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  const activeQuery = activeInput === "pickup" ? pickupQuery : destinationQuery;

  useEffect(() => {
    setPickupQuery(getLocationValue(pickup));
  }, [pickup]);

  useEffect(() => {
    setDestinationQuery(getLocationValue(destination));
  }, [destination]);

  useEffect(() => {
    const timeoutId = window.setTimeout(async () => {
      if (activeQuery.length < 3) {
        setSuggestions([]);
        setSearchError("");
        return;
      }

      try {
        setIsSearching(true);
        setSearchError("");

        const results = await searchLocations(activeQuery);
        setSuggestions(results);
      } catch (error) {
        console.error(error);
        setSuggestions([]);
        setSearchError("Could not search locations.");
      } finally {
        setIsSearching(false);
      }
    }, 400);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [activeQuery]);

  const handleFocus = (mode: SelectionMode) => {
    setActiveInput(mode);
    onChangeSelectionMode(mode);
  };

  const handleSelectSuggestion = (suggestion: LocationSuggestion) => {
    onSelectLocation(activeInput, suggestion);
    setSuggestions([]);
  };

  return (
    <section className="bottom-sheet">
      <h1>{!pickup ? "مبدا" : "مقصد"} خود را وارد کنید</h1>

      <input
        placeholder="مبدا"
        value={pickupQuery}
        style={{ textAlign: "right" }}
        onFocus={() => handleFocus("pickup")}
        onChange={(event) => setPickupQuery(event.target.value)}
      />

      <input
        placeholder="مقصد"
        value={destinationQuery}
        style={{ textAlign: "right" }}
        onFocus={() => handleFocus("destination")}
        onChange={(event) => setDestinationQuery(event.target.value)}
      />

      {suggestions.length > 0 && (
        <div className="پیشنهادات">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion.id}
              style={{ textAlign: "right" }}
              type="button"
              className="suggestion-item"
              onClick={() => handleSelectSuggestion(suggestion)}
            >
              {suggestion.label}
            </button>
          ))}
        </div>
      )}

      {!isSearching &&
        !searchError &&
        activeQuery.length >= 3 &&
        suggestions.length === 0 && (
          <div className="status-text">No results found.</div>
        )}

      {distance && <div>فاصله: {(distance / 1000).toFixed(1)} کیلومتر</div>}

      {duration && <div>زمان تا مقصد: {Math.ceil(duration / 60)} دقیقه</div>}

      {isRouteLoading && (
        <div className="status-text">Calculating route...</div>
      )}

      {routeError && <div className="error-text">{routeError}</div>}
    </section>
  );
}
