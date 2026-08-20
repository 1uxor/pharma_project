export default {
  // App-wide
  app: {
    name: 'PharmaNear',
    tagline: 'Trouvez une pharmacie près de vous',
  },

  // Tab labels
  tabs: {
    map: 'Carte',
    pharmacies: 'Pharmacies',
    duty: 'De garde',
    medicines: 'Médicaments',
    favorites: 'Favoris',
  },

  // Common actions
  actions: {
    search: 'Rechercher',
    cancel: 'Annuler',
    close: 'Fermer',
    back: 'Retour',
    call: 'Appeler',
    directions: 'Itinéraire',
    save: 'Sauvegarder',
    remove: 'Supprimer',
    retry: 'Réessayer',
    openWith: 'Ouvrir avec',
    report: 'Signaler une erreur',
    seeAll: 'Voir tout',
    filter: 'Filtrer',
    sort: 'Trier',
    confirm: 'Confirmer',
    settings: 'Paramètres',
  },

  // Map screen
  map: {
    title: 'Pharmacies à proximité',
    recenter: 'Recentrer',
    noPharmaciesFound: 'Aucune pharmacie trouvée dans cette zone.',
    loadingPharmacies: 'Chargement des pharmacies…',
    searchThisArea: 'Rechercher dans cette zone',
    pharmaciesCount_one: '{{count}} pharmacie',
    pharmaciesCount_other: '{{count}} pharmacies',
  },

  // List screen
  list: {
    title: 'Pharmacies',
    searchPlaceholder: 'Nom, ville, quartier…',
    sortByDistance: 'Distance',
    sortByName: 'Nom',
    filterOpenNow: 'Ouvertes maintenant',
    filterDuty: 'De garde',
    noResults: 'Aucun résultat',
    noResultsHint: 'Essayez un autre terme ou une autre ville.',
    pullToRefresh: 'Tirer pour actualiser',
    distanceUnknown: 'Distance inconnue',
  },

  // Pharmacy card / detail
  pharmacy: {
    open: 'Ouvert',
    closed: 'Fermé',
    closingSoon: 'Ferme bientôt',
    hoursUnknown: 'Horaires inconnus',
    dutyTonight: 'De garde ce soir',
    dutyNow: 'De garde maintenant',
    addToFavorites: 'Ajouter aux favoris',
    removeFromFavorites: 'Retirer des favoris',
    callPharmacy: 'Appeler la pharmacie',
    getDirections: 'Itinéraire',
    reportInaccuracy: 'Signaler une erreur',
    hours: 'Horaires',
    address: 'Adresse',
    phone: 'Téléphone',
    noPhone: 'Téléphone non disponible',
    noAddress: 'Adresse non disponible',
    noHours: 'Horaires non disponibles',
    inventory: 'Disponibilité médicaments',
    noInventory: 'Aucune information de stock disponible',
    dataSource: 'Source',
    lastUpdated: 'Mis à jour',
  },

  // De garde screen
  duty: {
    title: 'Pharmacies de garde',
    tonight: "Ce soir",
    tomorrow: 'Demain',
    selectCity: 'Choisir une ville',
    noDutyPharmacies: 'Aucune pharmacie de garde trouvée.',
    noDutyHint: 'Les données de garde ne sont pas encore disponibles pour cette ville ou cette date.',
    disclaimer:
      "Ces horaires de garde proviennent d'une source communautaire et n'ont pas été vérifiés officiellement. Appelez avant de vous déplacer.",
    reportedBy: 'Rapporté par {{source}}',
    updatedAt: 'Mis à jour {{time}}',
    verifiedBadge: 'DE GARDE ✓ Vérifié',
    communityBadge: 'Source communautaire',
    callFirst: 'Appelez avant de vous déplacer.',
  },

  // Medicine search
  medicines: {
    title: 'Médicaments',
    searchPlaceholder: 'Nom, DCI, classe thérapeutique…',
    noResults: 'Aucun médicament trouvé.',
    noResultsHint: "Vérifiez l'orthographe ou essayez le nom générique.",
    princeps: 'Princeps',
    generic: 'Générique',
    price: 'Prix public',
    prescription: 'Ordonnance requise',
    otc: 'Sans ordonnance',
    therapeuticClass: 'Classe thérapeutique',
    internationalName: 'DCI',
    form: 'Forme',
    dosage: 'Dosage',
    priceDisclaimer:
      'Prix indicatifs — vérifiez avec votre pharmacien, les prix peuvent avoir changé.',
    inStock: 'En stock',
    outOfStock: 'Rupture de stock',
    stockUnknown: 'Stock inconnu',
    nearbyPharmacies: 'Pharmacies à proximité ayant ce médicament',
    noPharmsWithMed: "Aucune pharmacie à proximité n'a signalé avoir ce médicament.",
  },

  // Favorites
  favorites: {
    title: 'Favoris',
    empty: "Vous n'avez pas encore de favoris.",
    emptyHint: 'Ajoutez des pharmacies à vos favoris depuis leur fiche.',
  },

  // Settings
  settings: {
    title: 'Paramètres',
    language: 'Langue',
    languageFr: 'Français',
    languageAr: 'العربية',
    languageEn: 'English',
    about: 'À propos',
    version: 'Version',
    dataSources: 'Sources de données',
    osmAttribution: '© OpenStreetMap contributors — données pharmacies',
    geoapifyAttribution: 'Géocodage par Geoapify',
    dataGaps:
      'Lacunes connues : aucun flux officiel de garde en temps réel au Maroc ; les prix des médicaments peuvent dater de plusieurs années.',
    reportBug: 'Signaler un problème',
    privacyTitle: 'Confidentialité',
    privacyBody:
      "Votre position est utilisée uniquement pour trouver des pharmacies à proximité. Elle n'est pas stockée ni partagée.",
    licenses: 'Licences',
    osmLicense: 'Données cartographiques : ODbL — OpenStreetMap contributors',
  },

  // Location
  location: {
    requesting: "Demande d'accès à votre position…",
    denied: 'Accès à la position refusé.',
    deniedHint: "Autorisez l'accès dans les paramètres de votre appareil pour trouver les pharmacies proches.",
    unavailable: 'Position non disponible.',
    enableInSettings: 'Activer dans les paramètres',
  },

  // Errors
  errors: {
    networkError: 'Erreur réseau. Vérifiez votre connexion.',
    loadFailed: 'Chargement échoué.',
    tryAgain: 'Réessayer',
    overpassTimeout: 'Le service de carte est lent. Réessayez dans un moment.',
    rateLimited: 'Trop de requêtes. Attendez quelques secondes.',
    generic: 'Une erreur est survenue.',
    noData: 'Aucune donnée disponible.',
  },

  // Attribution / legal
  attribution: {
    mapData: '© OpenStreetMap contributors',
    dataLicense: 'ODbL',
  },
};
