export type LocationPoint = {
  lng: number;
  lat: number;
  address?: string;
};

export type SelectionMode = "pickup" | "destination";

export type LocationSuggestion = {
  id: string;
  label: string;
  lng: number;
  lat: number;
};
