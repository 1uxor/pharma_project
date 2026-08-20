import type { Pharmacy } from '../types';

export type RootStackParamList = {
  Tabs: undefined;
  PharmacyDetail: { pharmacy: Pharmacy };
  Settings: undefined;
};

export type TabParamList = {
  Map: undefined;
  Pharmacies: undefined;
  Duty: undefined;
  Medicines: undefined;
  Favorites: undefined;
};
