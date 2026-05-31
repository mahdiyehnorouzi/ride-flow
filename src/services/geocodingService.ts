import type { LocationPoint, LocationSuggestion } from "../types/map";

const OPEN_ROUTE_SERVICE_API_KEY = import.meta.env.VITE_ORS_API_KEY;

type ReverseGeocodeResponse = {
  features?: Array<{
    properties?: {
      label?: string;
      name?: string;
      street?: string;
      neighbourhood?: string;
      borough?: string;
      county?: string;
      region?: string;
      country?: string;
    };
  }>;
};

type SearchLocationsResponse = {
  features?: Array<{
    properties?: {
      id?: string;
      label?: string;
      name?: string;
    };
    geometry?: {
      coordinates?: [number, number];
    };
  }>;
};

const cleanTehranLabel = (label: string) => {
  return label
    .replace(/,\s*Tehran,\s*Iran$/i, "")
    .replace(/,\s*Iran$/i, "")
    .replace(/,\s*Tehran$/i, "")
    .trim();
};

export const searchLocations = async (
  text: string,
): Promise<LocationSuggestion[]> => {
  if (!text.trim()) return [];

  const searchParams = new URLSearchParams({
    text,
    size: "5",

    // محدود به ایران
    "boundary.country": "IR",

    // تمرکز سرچ روی تهران
    "focus.point.lat": "35.6892",
    "focus.point.lon": "51.3890",

    // محدود کردن سرچ به محدوده تقریبی تهران
    "boundary.rect.min_lon": "51.05",
    "boundary.rect.min_lat": "35.50",
    "boundary.rect.max_lon": "51.75",
    "boundary.rect.max_lat": "35.90",
  });

  const response = await fetch(
    `https://api.openrouteservice.org/geocode/search?${searchParams.toString()}`,
    {
      headers: {
        Authorization: OPEN_ROUTE_SERVICE_API_KEY,
      },
    },
  );

  if (!response.ok) {
    throw new Error("Failed to search locations");
  }

  const data: SearchLocationsResponse = await response.json();

  return data.features
    ?.map((feature, index) => {
      const [lng, lat] = feature.geometry?.coordinates ?? [];

      if (!lng || !lat) return null;

      const rawLabel =
        feature.properties?.label ??
        feature.properties?.name ??
        "Unknown location";

      return {
        id: feature.properties?.id ?? `${lng}-${lat}-${index}`,
        label: cleanTehranLabel(rawLabel),
        lng,
        lat,
      };
    })
    .filter(Boolean) as LocationSuggestion[];
};

export const reverseGeocode = async ({
  lat,
  lng,
}: LocationPoint): Promise<string> => {
  const searchParams = new URLSearchParams({
    "point.lat": String(lat),
    "point.lon": String(lng),
    size: "1",
  });

  const response = await fetch(
    `https://api.openrouteservice.org/geocode/reverse?${searchParams.toString()}`,
    {
      headers: {
        Authorization: OPEN_ROUTE_SERVICE_API_KEY,
      },
    },
  );

  if (!response.ok) {
    throw new Error("Failed to reverse geocode location");
  }

  const data: ReverseGeocodeResponse = await response.json();

  const properties = data.features?.[0]?.properties;

  return (
    properties?.label ||
    properties?.name ||
    properties?.street ||
    "Selected location"
  );
};
