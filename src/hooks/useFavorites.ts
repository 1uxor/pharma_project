import { useApp } from '../context/AppContext';

/**
 * Convenience hook for favorites — wraps AppContext.
 * Favorite IDs are persisted in AsyncStorage via AppContext.
 */
export function useFavorites() {
  const { state, addFavorite, removeFavorite, isFavorite } = useApp();

  const toggleFavorite = (pharmacyId: string) => {
    if (isFavorite(pharmacyId)) {
      removeFavorite(pharmacyId);
    } else {
      addFavorite(pharmacyId);
    }
  };

  return {
    favoriteIds: state.favoriteIds,
    isFavorite,
    addFavorite,
    removeFavorite,
    toggleFavorite,
  };
}
