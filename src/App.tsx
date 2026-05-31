import "maplibre-gl/dist/maplibre-gl.css";
import "./App.css";

import { MapView } from "./components/mapView";
import { RideBottomSheet } from "./components/rideBottomSheet";
import { useRideMap } from "./hooks/useRideMap";

function App() {
  const {
    mapContainerRef,
    pickup,
    destination,
    distance,
    duration,
    isRouteLoading,
    routeError,
    changeSelectionMode,
    selectLocationFromSuggestion,
  } = useRideMap();

  return (
    <main className="app">
      <MapView mapContainerRef={mapContainerRef} />

      <RideBottomSheet
        pickup={pickup}
        destination={destination}
        distance={distance}
        duration={duration}
        isRouteLoading={isRouteLoading}
        routeError={routeError}
        onChangeSelectionMode={changeSelectionMode}
        onSelectLocation={selectLocationFromSuggestion}
      />
    </main>
  );
}

export default App;
