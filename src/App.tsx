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
    changeSelectionMode,
  } = useRideMap();

  return (
    <main className="app">
      <MapView mapContainerRef={mapContainerRef} />

      <RideBottomSheet
        pickup={pickup}
        destination={destination}
        distance={distance}
        duration={duration}
        onChangeSelectionMode={changeSelectionMode}
      />
    </main>
  );
}

export default App;
