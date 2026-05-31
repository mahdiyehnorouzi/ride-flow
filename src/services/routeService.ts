import type { LocationPoint } from "../types/map";

const OPEN_ROUTE_SERVICE_API_KEY = import.meta.env.VITE_ORS_API_KEY;

export const fetchRoute = async (
  pickup: LocationPoint,
  destination: LocationPoint,
) => {
  const response = await fetch(
    "https://api.openrouteservice.org/v2/directions/driving-car/geojson",
    {
      method: "POST",
      headers: {
        Authorization: OPEN_ROUTE_SERVICE_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        coordinates: [
          [pickup.lng, pickup.lat],
          [destination.lng, destination.lat],
        ],
      }),
    },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch route");
  }

  return response.json();
};
