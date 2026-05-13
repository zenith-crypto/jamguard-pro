export type Hospital = {
  id: string;
  name: string;
  short: string;
  lat: number;
  lng: number;
};

export const HOSPITALS: Hospital[] = [
  { id: "aiims", name: "AIIMS Delhi", short: "AIIMS", lat: 28.5672, lng: 77.21 },
  { id: "safdarjung", name: "Safdarjung Hospital", short: "SAFDARJUNG", lat: 28.568, lng: 77.207 },
  { id: "rml", name: "Dr. RML Hospital", short: "RML", lat: 28.6273, lng: 77.2087 },
  { id: "apollo", name: "Indraprastha Apollo (Sarita Vihar)", short: "APOLLO", lat: 28.541, lng: 77.2849 },
  { id: "max-saket", name: "Max Super Speciality, Saket", short: "MAX SAKET", lat: 28.529, lng: 77.2196 },
  { id: "fortis-vk", name: "Fortis Vasant Kunj", short: "FORTIS VK", lat: 28.527, lng: 77.1568 },
  { id: "ganga-ram", name: "Sir Ganga Ram Hospital", short: "GANGA RAM", lat: 28.6422, lng: 77.1908 },
  { id: "max-patparganj", name: "Max Super Speciality, Patparganj", short: "MAX PPG", lat: 28.6354, lng: 77.2999 },
];

export function getHospital(id: string): Hospital | undefined {
  return HOSPITALS.find((h) => h.id === id);
}
