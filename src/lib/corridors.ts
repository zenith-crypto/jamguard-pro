export type Corridor = {
  id: string;
  name: string;
  short: string;
  center: [number, number];
  zoom: number;
  // [minLat, maxLat, minLng, maxLng]
  bbox: [number, number, number, number];
  // Analytics district names that belong to this corridor
  districts: string[];
};

export const ALL_NCR: Corridor = {
  id: "all",
  name: "All Delhi NCR",
  short: "ALL NCR",
  center: [28.6139, 77.209],
  zoom: 10,
  bbox: [28.3, 28.9, 76.8, 77.55],
  districts: [
    "Connaught Place",
    "Dwarka",
    "Saket",
    "Noida",
    "Rohini",
    "Karol Bagh",
  ],
};

export const CORRIDORS: Corridor[] = [
  ALL_NCR,
  {
    id: "central",
    name: "Central Delhi · CP / ITO",
    short: "CENTRAL",
    center: [28.6328, 77.2197],
    zoom: 13,
    bbox: [28.60, 28.68, 77.17, 77.26],
    districts: ["Connaught Place", "Karol Bagh"],
  },
  {
    id: "south",
    name: "South Delhi · AIIMS / Saket",
    short: "SOUTH",
    center: [28.5494, 77.2200],
    zoom: 12,
    bbox: [28.48, 28.59, 77.17, 77.28],
    districts: ["Saket"],
  },
  {
    id: "east",
    name: "East Delhi · Akshardham / Mayur Vihar",
    short: "EAST",
    center: [28.6100, 77.2900],
    zoom: 13,
    bbox: [28.57, 28.66, 77.25, 77.35],
    districts: [],
  },
  {
    id: "west",
    name: "West Delhi · Dwarka / NH-48",
    short: "WEST",
    center: [28.5800, 77.0500],
    zoom: 12,
    bbox: [28.52, 28.66, 76.95, 77.18],
    districts: ["Dwarka"],
  },
  {
    id: "north",
    name: "North Delhi · Rohini / Azadpur",
    short: "NORTH",
    center: [28.7350, 77.1200],
    zoom: 12,
    bbox: [28.68, 28.80, 77.05, 77.22],
    districts: ["Rohini"],
  },
  {
    id: "noida",
    name: "Noida · Expressway",
    short: "NOIDA",
    center: [28.5350, 77.3910],
    zoom: 12,
    bbox: [28.45, 28.62, 77.30, 77.50],
    districts: ["Noida"],
  },
  {
    id: "gurgaon",
    name: "Gurgaon · NH-48",
    short: "GURGAON",
    center: [28.4595, 77.0266],
    zoom: 12,
    bbox: [28.36, 28.55, 76.92, 77.12],
    districts: [],
  },
];

export function inBbox(lat: number, lng: number, c: Corridor) {
  if (c.id === "all") return true;
  const [minLat, maxLat, minLng, maxLng] = c.bbox;
  return lat >= minLat && lat <= maxLat && lng >= minLng && lng <= maxLng;
}

export function getCorridor(id: string): Corridor {
  return CORRIDORS.find((c) => c.id === id) ?? ALL_NCR;
}
