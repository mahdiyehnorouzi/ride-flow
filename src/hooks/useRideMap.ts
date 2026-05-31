import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import type {
  LocationPoint,
  LocationSuggestion,
  SelectionMode,
} from "../types/map";
import { fetchRoute } from "../services/routeService";
import { reverseGeocode } from "../services/geocodingService";

const TEHRAN_CENTER: [number, number] = [51.389, 35.6892];

const ROUTE_SOURCE_ID = "route-source";
const ROUTE_LAYER_ID = "route-layer";

export function useRideMap() {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  const pickupMarkerRef = useRef<maplibregl.Marker | null>(null);
  const destinationMarkerRef = useRef<maplibregl.Marker | null>(null);

  const pickupRef = useRef<LocationPoint | null>(null);
  const destinationRef = useRef<LocationPoint | null>(null);
  const selectionModeRef = useRef<SelectionMode>("pickup");

  const [pickup, setPickup] = useState<LocationPoint | null>(null);
  const [destination, setDestination] = useState<LocationPoint | null>(null);

  const [selectionMode, setSelectionMode] = useState<SelectionMode>("pickup");

  const [distance, setDistance] = useState<number | null>(null);
  const [duration, setDuration] = useState<number | null>(null);

  const [isRouteLoading, setIsRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState("");

  const changeSelectionMode = (mode: SelectionMode) => {
    selectionModeRef.current = mode;
    setSelectionMode(mode);
  };

  const fitMapToPoints = (
    map: maplibregl.Map,
    pointA: LocationPoint,
    pointB: LocationPoint,
  ) => {
    const bounds = new maplibregl.LngLatBounds();

    bounds.extend([pointA.lng, pointA.lat]);
    bounds.extend([pointB.lng, pointB.lat]);

    map.fitBounds(bounds, {
      padding: {
        top: 80,
        right: 80,
        bottom: 260,
        left: 80,
      },
      maxZoom: 15,
      duration: 800,
    });
  };

  const drawRoute = (map: maplibregl.Map, coordinates: number[][]) => {
    const geojson: GeoJSON.Feature<GeoJSON.LineString> = {
      type: "Feature",
      geometry: {
        type: "LineString",
        coordinates,
      },
      properties: {},
    };

    if (!map.getSource(ROUTE_SOURCE_ID)) {
      map.addSource(ROUTE_SOURCE_ID, {
        type: "geojson",
        data: geojson,
      });

      map.addLayer({
        id: ROUTE_LAYER_ID,
        type: "line",
        source: ROUTE_SOURCE_ID,
        layout: {
          "line-cap": "round",
          "line-join": "round",
        },
        paint: {
          "line-color": "#2563eb",
          "line-width": 6,
        },
      });

      return;
    }

    const source = map.getSource(ROUTE_SOURCE_ID) as maplibregl.GeoJSONSource;

    source.setData(geojson);
  };

  const updateRoute = async (
    map: maplibregl.Map,
    pickupPoint: LocationPoint,
    destinationPoint: LocationPoint,
  ) => {
    try {
      setIsRouteLoading(true);
      setRouteError("");

      fitMapToPoints(map, pickupPoint, destinationPoint);

      const route = await fetchRoute(pickupPoint, destinationPoint);

      const coordinates = route.features?.[0]?.geometry?.coordinates;
      const summary = route.features?.[0]?.properties?.summary;

      if (!coordinates || !summary) {
        throw new Error("Route data is empty");
      }

      drawRoute(map, coordinates);

      setDistance(summary.distance);
      setDuration(summary.duration);
    } catch (error) {
      console.error(error);
      setRouteError("Could not calculate route. Please try again.");
    } finally {
      setIsRouteLoading(false);
    }
  };

  const selectLocationFromSuggestion = async (
    mode: SelectionMode,
    suggestion: LocationSuggestion,
  ) => {
    const map = mapRef.current;
    if (!map) return;

    const selectedLocation: LocationPoint = {
      lng: suggestion.lng,
      lat: suggestion.lat,
      address: suggestion.label,
    };

    if (mode === "pickup") {
      pickupRef.current = selectedLocation;
      setPickup(selectedLocation);

      if (pickupMarkerRef.current) {
        pickupMarkerRef.current.setLngLat([suggestion.lng, suggestion.lat]);
      } else {
        pickupMarkerRef.current = new maplibregl.Marker({
          color: "#111827",
        })
          .setLngLat([suggestion.lng, suggestion.lat])
          .addTo(map);
      }

      if (destinationRef.current) {
        await updateRoute(map, selectedLocation, destinationRef.current);
      } else {
        map.flyTo({
          center: [suggestion.lng, suggestion.lat],
          zoom: 15,
        });
      }

      changeSelectionMode("destination");
      return;
    }

    destinationRef.current = selectedLocation;
    setDestination(selectedLocation);

    if (destinationMarkerRef.current) {
      destinationMarkerRef.current.setLngLat([suggestion.lng, suggestion.lat]);
    } else {
      destinationMarkerRef.current = new maplibregl.Marker({
        color: "#ef4444",
      })
        .setLngLat([suggestion.lng, suggestion.lat])
        .addTo(map);
    }

    if (pickupRef.current) {
      await updateRoute(map, pickupRef.current, selectedLocation);
    } else {
      map.flyTo({
        center: [suggestion.lng, suggestion.lat],
        zoom: 15,
      });
    }
  };

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution: "© OpenStreetMap contributors",
          },
        },
        layers: [{ id: "osm", type: "raster", source: "osm" }],
      },
      center: TEHRAN_CENTER,
      zoom: 12,
    });

    map.addControl(new maplibregl.NavigationControl(), "top-right");

    map.on("click", async (event) => {
      const { lng, lat } = event.lngLat;

      if (selectionModeRef.current === "pickup") {
        const selectedPickup = { lng, lat };
        const pickupAddress = await reverseGeocode(selectedPickup);

        const newPickup = {
          ...selectedPickup,
          address: pickupAddress,
        };

        pickupRef.current = newPickup;
        setPickup(newPickup);

        if (pickupMarkerRef.current) {
          pickupMarkerRef.current.setLngLat([lng, lat]);
        } else {
          pickupMarkerRef.current = new maplibregl.Marker({
            color: "#111827",
          })
            .setLngLat([lng, lat])
            .addTo(map);
        }

        if (destinationRef.current) {
          await updateRoute(map, newPickup, destinationRef.current);
        }

        changeSelectionMode("destination");
        return;
      }

      const selectedDestination = { lng, lat };
      const destinationAddress = await reverseGeocode(selectedDestination);

      const newDestination = {
        ...selectedDestination,
        address: destinationAddress,
      };

      destinationRef.current = newDestination;
      setDestination(newDestination);

      if (destinationMarkerRef.current) {
        destinationMarkerRef.current.setLngLat([lng, lat]);
      } else {
        destinationMarkerRef.current = new maplibregl.Marker({
          color: "#ef4444",
        })
          .setLngLat([lng, lat])
          .addTo(map);
      }

      if (pickupRef.current) {
        await updateRoute(map, pickupRef.current, newDestination);
      }
    });

    mapRef.current = map;

    return () => {
      pickupMarkerRef.current?.remove();
      destinationMarkerRef.current?.remove();
      map.remove();

      mapRef.current = null;
      pickupMarkerRef.current = null;
      destinationMarkerRef.current = null;
    };
  }, []);

  return {
    mapContainerRef,
    pickup,
    destination,
    distance,
    duration,
    selectionMode,
    changeSelectionMode,
    selectLocationFromSuggestion,
    isRouteLoading,
    routeError,
  };
}
