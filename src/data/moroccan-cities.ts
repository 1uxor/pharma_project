import type { MoroccanCity } from '../types';

/**
 * Seed list of Moroccan cities used for city browsing and filtering.
 * Based on the Maroc_Regions_Villes_API dataset structure.
 * Sorted by population descending so "choose city" lists big cities first.
 *
 * Coordinates are city-center approximations for map centering only —
 * actual pharmacy searches use Overpass bbox queries, not these coords.
 */
export const MOROCCAN_CITIES: MoroccanCity[] = [
  {
    id: 'casablanca',
    name: 'Casablanca',
    nameFr: 'Casablanca',
    nameAr: 'الدار البيضاء',
    region: 'Casablanca-Settat',
    regionAr: 'الدار البيضاء-سطات',
    coordinates: { latitude: 33.5731, longitude: -7.5898 },
    population: 3_752_000,
  },
  {
    id: 'rabat',
    name: 'Rabat',
    nameFr: 'Rabat',
    nameAr: 'الرباط',
    region: 'Rabat-Salé-Kénitra',
    regionAr: 'الرباط-سلا-القنيطرة',
    coordinates: { latitude: 34.0209, longitude: -6.8416 },
    population: 577_000,
  },
  {
    id: 'fes',
    name: 'Fès',
    nameFr: 'Fès',
    nameAr: 'فاس',
    region: 'Fès-Meknès',
    regionAr: 'فاس-مكناس',
    coordinates: { latitude: 34.0181, longitude: -5.0078 },
    population: 1_112_000,
  },
  {
    id: 'marrakech',
    name: 'Marrakech',
    nameFr: 'Marrakech',
    nameAr: 'مراكش',
    region: 'Marrakech-Safi',
    regionAr: 'مراكش-آسفي',
    coordinates: { latitude: 31.6295, longitude: -7.9811 },
    population: 928_000,
  },
  {
    id: 'tangier',
    name: 'Tanger',
    nameFr: 'Tanger',
    nameAr: 'طنجة',
    region: 'Tanger-Tétouan-Al Hoceïma',
    regionAr: 'طنجة-تطوان-الحسيمة',
    coordinates: { latitude: 35.7595, longitude: -5.8340 },
    population: 947_000,
  },
  {
    id: 'agadir',
    name: 'Agadir',
    nameFr: 'Agadir',
    nameAr: 'أكادير',
    region: 'Souss-Massa',
    regionAr: 'سوس-ماسة',
    coordinates: { latitude: 30.4278, longitude: -9.5981 },
    population: 421_000,
  },
  {
    id: 'meknes',
    name: 'Meknès',
    nameFr: 'Meknès',
    nameAr: 'مكناس',
    region: 'Fès-Meknès',
    regionAr: 'فاس-مكناس',
    coordinates: { latitude: 33.8935, longitude: -5.5473 },
    population: 632_000,
  },
  {
    id: 'oujda',
    name: 'Oujda',
    nameFr: 'Oujda',
    nameAr: 'وجدة',
    region: 'Oriental',
    regionAr: 'الشرق',
    coordinates: { latitude: 34.6814, longitude: -1.9086 },
    population: 494_000,
  },
  {
    id: 'kenitra',
    name: 'Kénitra',
    nameFr: 'Kénitra',
    nameAr: 'القنيطرة',
    region: 'Rabat-Salé-Kénitra',
    regionAr: 'الرباط-سلا-القنيطرة',
    coordinates: { latitude: 34.2610, longitude: -6.5802 },
    population: 431_000,
  },
  {
    id: 'sale',
    name: 'Salé',
    nameFr: 'Salé',
    nameAr: 'سلا',
    region: 'Rabat-Salé-Kénitra',
    regionAr: 'الرباط-سلا-القنيطرة',
    coordinates: { latitude: 34.0531, longitude: -6.7985 },
    population: 890_000,
  },
  {
    id: 'tetouan',
    name: 'Tétouan',
    nameFr: 'Tétouan',
    nameAr: 'تطوان',
    region: 'Tanger-Tétouan-Al Hoceïma',
    regionAr: 'طنجة-تطوان-الحسيمة',
    coordinates: { latitude: 35.5785, longitude: -5.3684 },
    population: 381_000,
  },
  {
    id: 'el-jadida',
    name: 'El Jadida',
    nameFr: 'El Jadida',
    nameAr: 'الجديدة',
    region: 'Casablanca-Settat',
    regionAr: 'الدار البيضاء-سطات',
    coordinates: { latitude: 33.2549, longitude: -8.5079 },
    population: 194_000,
  },
  {
    id: 'safi',
    name: 'Safi',
    nameFr: 'Safi',
    nameAr: 'آسفي',
    region: 'Marrakech-Safi',
    regionAr: 'مراكش-آسفي',
    coordinates: { latitude: 32.2994, longitude: -9.2372 },
    population: 308_000,
  },
  {
    id: 'mohammedia',
    name: 'Mohammedia',
    nameFr: 'Mohammedia',
    nameAr: 'المحمدية',
    region: 'Casablanca-Settat',
    regionAr: 'الدار البيضاء-سطات',
    coordinates: { latitude: 33.6861, longitude: -7.3833 },
    population: 188_000,
  },
  {
    id: 'beni-mellal',
    name: 'Béni Mellal',
    nameFr: 'Béni Mellal',
    nameAr: 'بني ملال',
    region: 'Béni Mellal-Khénifra',
    regionAr: 'بني ملال-خنيفرة',
    coordinates: { latitude: 32.3373, longitude: -6.3498 },
    population: 192_000,
  },
  {
    id: 'nador',
    name: 'Nador',
    nameFr: 'Nador',
    nameAr: 'الناظور',
    region: 'Oriental',
    regionAr: 'الشرق',
    coordinates: { latitude: 35.1740, longitude: -2.9287 },
    population: 162_000,
  },
  {
    id: 'taza',
    name: 'Taza',
    nameFr: 'Taza',
    nameAr: 'تازة',
    region: 'Fès-Meknès',
    regionAr: 'فاس-مكناس',
    coordinates: { latitude: 34.2100, longitude: -4.0100 },
    population: 148_000,
  },
  {
    id: 'settat',
    name: 'Settat',
    nameFr: 'Settat',
    nameAr: 'سطات',
    region: 'Casablanca-Settat',
    regionAr: 'الدار البيضاء-سطات',
    coordinates: { latitude: 33.0017, longitude: -7.6168 },
    population: 142_000,
  },
];

export function getCityById(id: string): MoroccanCity | undefined {
  return MOROCCAN_CITIES.find((c) => c.id === id);
}

export function searchCities(query: string): MoroccanCity[] {
  const q = query.toLowerCase().trim();
  if (!q) return MOROCCAN_CITIES;
  return MOROCCAN_CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.nameAr.includes(q) ||
      c.nameFr.toLowerCase().includes(q)
  );
}
