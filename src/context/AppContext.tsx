import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useRef,
  type ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PharmacyProviderChain } from '../providers/pharmacy';
import { DutyPharmacyProvider } from '../providers/duty';
import { MedicineCatalogueService } from '../providers/medicine';
import { GeocodingService } from '../services/GeocodingService';
import type { SupportedLanguage } from '../localization';

const FAVORITES_KEY = '@pharmanear/favorites';

interface AppState {
  favoriteIds: string[];
  language: SupportedLanguage;
  geoapifyKey: string;
}

type AppAction =
  | { type: 'ADD_FAVORITE'; pharmacyId: string }
  | { type: 'REMOVE_FAVORITE'; pharmacyId: string }
  | { type: 'SET_LANGUAGE'; lang: SupportedLanguage }
  | { type: 'SET_FAVORITES'; ids: string[] };

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'ADD_FAVORITE':
      if (state.favoriteIds.includes(action.pharmacyId)) return state;
      return { ...state, favoriteIds: [...state.favoriteIds, action.pharmacyId] };
    case 'REMOVE_FAVORITE':
      return {
        ...state,
        favoriteIds: state.favoriteIds.filter((id) => id !== action.pharmacyId),
      };
    case 'SET_LANGUAGE':
      return { ...state, language: action.lang };
    case 'SET_FAVORITES':
      return { ...state, favoriteIds: action.ids };
    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  addFavorite: (pharmacyId: string) => void;
  removeFavorite: (pharmacyId: string) => void;
  isFavorite: (pharmacyId: string) => boolean;
  setLanguage: (lang: SupportedLanguage) => void;
  // Shared service instances
  pharmacyProvider: PharmacyProviderChain;
  dutyProvider: DutyPharmacyProvider;
  medicineService: MedicineCatalogueService;
  geocodingService: GeocodingService;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({
  children,
  geoapifyKey = '',
}: {
  children: ReactNode;
  geoapifyKey?: string;
}) {
  const [state, dispatch] = useReducer(appReducer, {
    favoriteIds: [],
    language: 'fr',
    geoapifyKey,
  });

  // Singleton service instances — created once on mount
  const pharmacyProvider = useRef(new PharmacyProviderChain(geoapifyKey)).current;
  const dutyProvider = useRef(new DutyPharmacyProvider()).current;
  const medicineService = useRef(new MedicineCatalogueService()).current;
  const geocodingService = useRef(new GeocodingService(geoapifyKey)).current;

  // Persist favorites to AsyncStorage
  useEffect(() => {
    AsyncStorage.getItem(FAVORITES_KEY).then((raw) => {
      if (raw) {
        try {
          const ids: string[] = JSON.parse(raw);
          dispatch({ type: 'SET_FAVORITES', ids });
        } catch {
          // corrupted data — start fresh
        }
      }
    });
  }, []);

  const addFavorite = (pharmacyId: string) => {
    dispatch({ type: 'ADD_FAVORITE', pharmacyId });
    // Persist asynchronously
    AsyncStorage.getItem(FAVORITES_KEY).then((raw) => {
      const ids: string[] = raw ? JSON.parse(raw) : [];
      if (!ids.includes(pharmacyId)) {
        AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify([...ids, pharmacyId]));
      }
    });
  };

  const removeFavorite = (pharmacyId: string) => {
    dispatch({ type: 'REMOVE_FAVORITE', pharmacyId });
    AsyncStorage.getItem(FAVORITES_KEY).then((raw) => {
      const ids: string[] = raw ? JSON.parse(raw) : [];
      AsyncStorage.setItem(
        FAVORITES_KEY,
        JSON.stringify(ids.filter((id) => id !== pharmacyId))
      );
    });
  };

  const isFavorite = (pharmacyId: string) => state.favoriteIds.includes(pharmacyId);

  const setLanguage = (lang: SupportedLanguage) => {
    dispatch({ type: 'SET_LANGUAGE', lang });
  };

  return (
    <AppContext.Provider
      value={{
        state,
        addFavorite,
        removeFavorite,
        isFavorite,
        setLanguage,
        pharmacyProvider,
        dutyProvider,
        medicineService,
        geocodingService,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
