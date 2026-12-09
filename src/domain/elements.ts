export interface IconDefinition {
  id: string;
  name: string;
  category: string;
  tags: string[];
}

export interface ComponentPreset {
  id: string;
  name: string;
  category: string;
  description: string;
  kind: 'rectangle' | 'circle' | 'text' | 'image' | 'icon';
  width: number;
  height: number;
  content: string;
  fill: string;
  fillEnd?: string;
  gradient?: boolean;
  stroke?: string;
  strokeWidth?: number;
  radius?: number;
  corners?: [number, number, number, number];
  fontSize?: number;
  fontWeight?: number;
  fontFamily?: string;
  textColor?: string;
}

export const ICON_CATEGORIES = [
  { id: 'all', name: 'Toutes les icônes' },
  { id: 'shapes', name: 'Formes & Symboles' },
  { id: 'interface', name: 'Interface & Outils' },
  { id: 'media', name: 'Médias & Audio' },
  { id: 'navigation', name: 'Navigation & Flèches' },
  { id: 'commerce', name: 'Commerce & Finances' },
  { id: 'communication', name: 'Communication' },
  { id: 'devices', name: 'Appareils & Tech' },
  { id: 'nature', name: 'Nature & Météo' },
] as const;

export const ICON_LIBRARY: IconDefinition[] = [
  // Formes & Symboles
  { id: 'heart', name: 'Cœur', category: 'shapes', tags: ['favori', 'amour', 'like', 'love'] },
  { id: 'star', name: 'Étoile', category: 'shapes', tags: ['note', 'favori', 'star', 'badge'] },
  { id: 'sparkles', name: 'Étincelles', category: 'shapes', tags: ['brillance', 'magie', 'nouveau', 'ai'] },
  { id: 'zap', name: 'Éclair', category: 'shapes', tags: ['énergie', 'rapide', 'éclair', 'power'] },
  { id: 'flame', name: 'Flamme', category: 'shapes', tags: ['feu', 'tendance', 'hot', 'burn'] },
  { id: 'shield', name: 'Bouclier', category: 'shapes', tags: ['sécurité', 'protection', 'safe'] },
  { id: 'shield-check', name: 'Sécurité validée', category: 'shapes', tags: ['sécurité', 'validé', 'protégé'] },
  { id: 'bookmark', name: 'Signet', category: 'shapes', tags: ['marque-page', 'enregistrer', 'save'] },
  { id: 'award', name: 'Trophée', category: 'shapes', tags: ['médaille', 'prix', 'récompense'] },
  { id: 'crown', name: 'Couronne', category: 'shapes', tags: ['roi', 'premium', 'vip', 'leader'] },
  { id: 'badge-percent', name: 'Badge réduction', category: 'shapes', tags: ['solde', 'promo', 'offre'] },
  { id: 'gem', name: 'Diamant', category: 'shapes', tags: ['pierre', 'précieux', 'luxe', 'gem'] },
  { id: 'target', name: 'Cible', category: 'shapes', tags: ['objectif', 'visée', 'focus'] },
  { id: 'flag', name: 'Drapeau', category: 'shapes', tags: ['marquer', 'étape', 'pays'] },

  // Interface & Outils
  { id: 'search', name: 'Recherche', category: 'interface', tags: ['loupe', 'chercher', 'find'] },
  { id: 'settings', name: 'Paramètres', category: 'interface', tags: ['roue', 'configuration', 'options'] },
  { id: 'sliders', name: 'Filtres curseurs', category: 'interface', tags: ['ajustement', 'niveaux', 'contrôles'] },
  { id: 'bell', name: 'Notification', category: 'interface', tags: ['cloche', 'alerte', 'rappel'] },
  { id: 'check', name: 'Validation', category: 'interface', tags: ['oui', 'ok', 'cocher', 'succès'] },
  { id: 'check-check', name: 'Double validation', category: 'interface', tags: ['lu', 'reçu', 'confirmé'] },
  { id: 'x', name: 'Fermer', category: 'interface', tags: ['croix', 'annuler', 'supprimer'] },
  { id: 'plus', name: 'Ajouter', category: 'interface', tags: ['créer', 'nouveau', 'plus'] },
  { id: 'minus', name: 'Diminuer', category: 'interface', tags: ['retirer', 'moins', 'réduire'] },
  { id: 'lock', name: 'Verrouiller', category: 'interface', tags: ['sécurité', 'fermé', 'cadenas'] },
  { id: 'unlock', name: 'Déverrouiller', category: 'interface', tags: ['ouvert', 'accès', 'libérer'] },
  { id: 'trash-2', name: 'Poubelle', category: 'interface', tags: ['supprimer', 'effacer', 'delete'] },
  { id: 'edit-3', name: 'Éditer', category: 'interface', tags: ['crayon', 'modifier', 'écrire'] },
  { id: 'copy', name: 'Copier', category: 'interface', tags: ['dupliquer', 'presse-papier'] },
  { id: 'share-2', name: 'Partager', category: 'interface', tags: ['réseaux', 'envoyer', 'export'] },
  { id: 'download', name: 'Télécharger', category: 'interface', tags: ['enregistrer', 'save', 'get'] },
  { id: 'upload', name: 'Téléverser', category: 'interface', tags: ['importer', 'envoyer', 'push'] },
  { id: 'eye', name: 'Visible', category: 'interface', tags: ['œil', 'afficher', 'voir'] },
  { id: 'eye-off', name: 'Masqué', category: 'interface', tags: ['œil barré', 'cacher', 'secret'] },
  { id: 'filter', name: 'Entonnoir filtre', category: 'interface', tags: ['trier', 'sélectionner'] },
  { id: 'maximize-2', name: 'Plein écran', category: 'interface', tags: ['agrandir', 'expand'] },
  { id: 'refresh-cw', name: 'Actualiser', category: 'interface', tags: ['recharger', 'boucle', 'synchro'] },
  { id: 'info', name: 'Information', category: 'interface', tags: ['aide', 'détail', 'bulle'] },
  { id: 'help-circle', name: 'Aide', category: 'interface', tags: ['question', 'support', 'faq'] },

  // Médias & Audio
  { id: 'play', name: 'Lecture', category: 'media', tags: ['démarrer', 'vidéo', 'audio', 'start'] },
  { id: 'pause', name: 'Pause', category: 'media', tags: ['arrêter', 'suspendre', 'stop'] },
  { id: 'skip-forward', name: 'Suivant', category: 'media', tags: ['piste', 'morceau', 'next'] },
  { id: 'skip-back', name: 'Précédent', category: 'media', tags: ['piste', 'morceau', 'prev'] },
  { id: 'volume-2', name: 'Volume fort', category: 'media', tags: ['son', 'musique', 'haut-parleur'] },
  { id: 'volume-x', name: 'Muet', category: 'media', tags: ['silence', 'mute', 'sans son'] },
  { id: 'music', name: 'Musique', category: 'media', tags: ['note', 'chanson', 'mélodie'] },
  { id: 'headphones', name: 'Casque audio', category: 'media', tags: ['écoute', 'musique', 'podcast'] },
  { id: 'mic', name: 'Microphone', category: 'media', tags: ['voix', 'enregistrement', 'parler'] },
  { id: 'camera', name: 'Appareil photo', category: 'media', tags: ['photo', 'cliché', 'image'] },
  { id: 'video', name: 'Caméra vidéo', category: 'media', tags: ['film', 'tournage', 'clip'] },
  { id: 'image', name: 'Image', category: 'media', tags: ['galerie', 'photo', 'illustration'] },
  { id: 'disc', name: 'Disque vinyle', category: 'media', tags: ['cd', 'album', 'rotation'] },
  { id: 'radio', name: 'Signal radio', category: 'media', tags: ['onde', 'direct', 'live'] },
  { id: 'repeat', name: 'Répéter', category: 'media', tags: ['boucle', 'loop', 'rejouer'] },
  { id: 'shuffle', name: 'Aléatoire', category: 'media', tags: ['mélange', 'random', 'mix'] },

  // Navigation & Flèches
  { id: 'arrow-right', name: 'Flèche droite', category: 'navigation', tags: ['avancer', 'continuer', 'next'] },
  { id: 'arrow-left', name: 'Flèche gauche', category: 'navigation', tags: ['reculer', 'retour', 'back'] },
  { id: 'arrow-up', name: 'Flèche haut', category: 'navigation', tags: ['monter', 'haut'] },
  { id: 'arrow-down', name: 'Flèche bas', category: 'navigation', tags: ['descendre', 'bas'] },
  { id: 'chevron-right', name: 'Chevron droit', category: 'navigation', tags: ['suivant', 'ouvrir'] },
  { id: 'chevron-left', name: 'Chevron gauche', category: 'navigation', tags: ['précédent', 'fermer'] },
  { id: 'chevron-down', name: 'Chevron bas', category: 'navigation', tags: ['dérouler', 'menu'] },
  { id: 'chevron-up', name: 'Chevron haut', category: 'navigation', tags: ['replier', 'fermer'] },
  { id: 'move-right', name: 'Flèche étirée', category: 'navigation', tags: ['action', 'direction'] },
  { id: 'compass', name: 'Boussole', category: 'navigation', tags: ['orientation', 'nord', 'guide'] },
  { id: 'map-pin', name: 'Localisation', category: 'navigation', tags: ['adresse', 'lieu', 'gps', 'pin'] },
  { id: 'navigation', name: 'Curseur GPS', category: 'navigation', tags: ['direction', 'trajet', 'route'] },
  { id: 'external-link', name: 'Lien externe', category: 'navigation', tags: ['ouvrir', 'site', 'web'] },
  { id: 'corner-down-right', name: 'Retour à la ligne', category: 'navigation', tags: ['entrer', 'direction'] },

  // Commerce & Finances
  { id: 'shopping-bag', name: 'Sac shopping', category: 'commerce', tags: ['boutique', 'achat', 'produit'] },
  { id: 'shopping-cart', name: 'Panier', category: 'commerce', tags: ['panier', 'commande', 'store'] },
  { id: 'credit-card', name: 'Carte bancaire', category: 'commerce', tags: ['paiement', 'achat', 'visa'] },
  { id: 'wallet', name: 'Portefeuille', category: 'commerce', tags: ['argent', 'fonds', 'solde'] },
  { id: 'tag', name: 'Étiquette de prix', category: 'commerce', tags: ['promo', 'catégorie', 'label'] },
  { id: 'gift', name: 'Cadeau', category: 'commerce', tags: ['surprise', 'fête', 'bonus'] },
  { id: 'clock', name: 'Horloge', category: 'commerce', tags: ['temps', 'heure', 'durée', 'délai'] },
  { id: 'calendar', name: 'Calendrier', category: 'commerce', tags: ['date', 'agenda', 'rendez-vous'] },
  { id: 'package', name: 'Colis', category: 'commerce', tags: ['livraison', 'envoi', 'boîte'] },
  { id: 'truck', name: 'Camion livraison', category: 'commerce', tags: ['expédition', 'transport'] },

  // Communication
  { id: 'message-circle', name: 'Bulle message', category: 'communication', tags: ['chat', 'discussion', 'parler'] },
  { id: 'message-square', name: 'Bulle carrée', category: 'communication', tags: ['avis', 'commentaire'] },
  { id: 'mail', name: 'Courrier', category: 'communication', tags: ['email', 'lettre', 'contact'] },
  { id: 'phone', name: 'Téléphone appel', category: 'communication', tags: ['contact', 'numéro', 'call'] },
  { id: 'user', name: 'Utilisateur', category: 'communication', tags: ['profil', 'compte', 'personne'] },
  { id: 'users', name: 'Groupe utilisateurs', category: 'communication', tags: ['équipe', 'communauté'] },
  { id: 'thumbs-up', name: 'Pouce en l’air', category: 'communication', tags: ['j’aime', 'accord', 'top'] },
  { id: 'send', name: 'Envoyer', category: 'communication', tags: ['avion', 'message', 'poster'] },

  // Appareils & Tech
  { id: 'smartphone', name: 'Smartphone', category: 'devices', tags: ['mobile', 'téléphone', 'écran'] },
  { id: 'laptop', name: 'Ordinateur portable', category: 'devices', tags: ['pc', 'macbook', 'écran'] },
  { id: 'tablet', name: 'Tablette tactile', category: 'devices', tags: ['ipad', 'écran', 'tablette'] },
  { id: 'monitor', name: 'Écran de bureau', category: 'devices', tags: ['display', 'bureau', 'tv'] },
  { id: 'wifi', name: 'Wi-Fi', category: 'devices', tags: ['réseau', 'connexion', 'internet'] },
  { id: 'battery-charging', name: 'Batterie en charge', category: 'devices', tags: ['énergie', 'puissance'] },
  { id: 'cpu', name: 'Processeur', category: 'devices', tags: ['puce', 'vitesse', 'calcul'] },
  { id: 'hard-drive', name: 'Disque local', category: 'devices', tags: ['stockage', 'données', 'ssd'] },

  // Nature & Météo
  { id: 'sun', name: 'Soleil', category: 'nature', tags: ['jour', 'lumière', 'chaleur', 'clair'] },
  { id: 'moon', name: 'Lune', category: 'nature', tags: ['nuit', 'sombre', 'sommeil'] },
  { id: 'cloud', name: 'Nuage', category: 'nature', tags: ['ciel', 'météo', 'cloud'] },
  { id: 'droplets', name: 'Gouttes d’eau', category: 'nature', tags: ['pluie', 'humidité', 'eau'] },
  { id: 'wind', name: 'Vent', category: 'nature', tags: ['brise', 'mouvement', 'air'] },
  { id: 'globe', name: 'Globe terrestre', category: 'nature', tags: ['monde', 'terre', 'international'] },
  { id: 'leaf', name: 'Feuille végétale', category: 'nature', tags: ['écologie', 'nature', 'plante'] },
];

export const SHAPE_PRESETS = [
  { id: 'rect-rounded', name: 'Rectangle arrondi', kind: 'rectangle', width: 220, height: 120, fill: '#ddeeac', radius: 18 },
  { id: 'pill-cta', name: 'Bouton Pilule', kind: 'rectangle', width: 180, height: 48, fill: '#242b18', stroke: '#ddeeac', strokeWidth: 1.5, radius: 24 },
  { id: 'circle-badge', name: 'Cercle insigne', kind: 'circle', width: 90, height: 90, fill: '#bba3ed', stroke: '#e9eae5', strokeWidth: 2 },
  { id: 'gradient-card', name: 'Surface dégradée', kind: 'rectangle', width: 280, height: 160, fill: '#bba3ed', fillEnd: '#ddeeac', gradient: true, radius: 22 },
  { id: 'polygon-star', name: 'Polygone régulier', kind: 'polygon', width: 120, height: 120, fill: '#e6a88c', radius: 8 },
  { id: 'accent-line', name: 'Séparateur fin', kind: 'line', width: 240, height: 2, fill: '#ddeeac', radius: 1 },
];

export const UI_PRESETS = [
  {
    id: 'primary-button',
    name: 'Bouton d’action principal',
    category: 'Contrôles',
    items: [
      { name: 'Fond bouton', kind: 'rectangle', width: 200, height: 50, fill: '#ddeeac', radius: 25 },
      { name: 'Texte CTA', kind: 'text', content: 'Démarrer l’expérience', width: 180, height: 24, fontSize: 13, fontWeight: 600, fill: '#242b18', textAlign: 'center' },
    ],
  },
  {
    id: 'status-chip',
    name: 'Pastille de statut',
    category: 'Badges',
    items: [
      { name: 'Fond pastille', kind: 'rectangle', width: 110, height: 32, fill: '#32362a', stroke: '#ddeeac', strokeWidth: 1, radius: 16 },
      { name: 'Texte statut', kind: 'text', content: '● EN LIGNE', width: 90, height: 20, fontSize: 10, fontWeight: 600, fill: '#ddeeac', textAlign: 'center' },
    ],
  },
  {
    id: 'user-avatar-badge',
    name: 'Avatar avec badge vérifié',
    category: 'Profil',
    items: [
      { name: 'Cercle avatar', kind: 'circle', width: 70, height: 70, fill: '#bba3ed' },
      { name: 'Initiale', kind: 'text', content: 'F', width: 70, height: 70, fontSize: 28, fontWeight: 700, fill: '#211e29', textAlign: 'center' },
    ],
  },
  {
    id: 'metric-card',
    name: 'Carte métrique KPI',
    category: 'Données',
    items: [
      { name: 'Fond métrique', kind: 'rectangle', width: 180, height: 110, fill: '#242629', radius: 14, stroke: '#3a3e42', strokeWidth: 1 },
      { name: 'Libellé métrique', kind: 'text', content: 'CADENCE', width: 150, height: 16, fontSize: 10, fontWeight: 600, fill: '#929496' },
      { name: 'Valeur métrique', kind: 'text', content: '120 FPS', width: 150, height: 34, fontSize: 26, fontWeight: 700, fill: '#ddeeac' },
    ],
  },
];

export const CURATED_IMAGE_PRESETS = [
  {
    id: 'aura-music',
    name: 'Pochette Aura Ambient',
    description: 'Dégradé subtil lilas & vert citron pour prototypes musicaux et interfaces épurées',
    url: '/images/aura-artwork.jpg',
    category: 'Art abstrait',
  },
  {
    id: 'studio-mesh',
    name: 'Dégradé Studio Mesh',
    description: 'Ondes lumineuses douces inspirées des interfaces modernes',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%231e2124"/><stop offset="50%" stop-color="%23302b3d"/><stop offset="100%" stop-color="%231a231d"/></linearGradient><radialGradient id="r1" cx="30%" cy="30%" r="50%"><stop offset="0%" stop-color="%23ddeeac" stop-opacity="0.8"/><stop offset="100%" stop-color="%231e2124" stop-opacity="0"/></radialGradient><radialGradient id="r2" cx="70%" cy="70%" r="60%"><stop offset="0%" stop-color="%23bba3ed" stop-opacity="0.8"/><stop offset="100%" stop-color="%231e2124" stop-opacity="0"/></radialGradient></defs><rect width="800" height="800" fill="url(%23g)"/><circle cx="280" cy="280" r="300" fill="url(%23r1)"/><circle cx="560" cy="560" r="360" fill="url(%23r2)"/></svg>',
    category: 'Dégradés',
  },
  {
    id: 'neon-waves',
    name: 'Ondes Cyber & Lignes',
    description: 'Lignes vectorielles dynamiques et reflets néon',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800"><rect width="800" height="800" fill="%23151618"/><g fill="none" stroke="%23ddeeac" stroke-width="1.5" opacity="0.4"><circle cx="400" cy="400" r="100"/><circle cx="400" cy="400" r="180"/><circle cx="400" cy="400" r="260"/><circle cx="400" cy="400" r="340"/></g><g fill="none" stroke="%23bba3ed" stroke-width="2" opacity="0.6"><path d="M 100 400 Q 250 200 400 400 T 700 400"/><path d="M 100 450 Q 250 250 400 450 T 700 450"/><path d="M 100 350 Q 250 150 400 350 T 700 350"/></g></svg>',
    category: 'Vecteurs',
  },
  {
    id: 'geometric-bloom',
    name: 'Composition Florale Géométrique',
    description: 'Motifs circulaires et pastel pour cartes et dashboards',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800"><rect width="800" height="800" fill="%2322262a"/><circle cx="400" cy="300" r="160" fill="%23e5f5a1"/><circle cx="520" cy="480" r="130" fill="%23b49de3"/><rect x="220" y="440" width="180" height="180" rx="36" fill="%23ef977e" transform="rotate(15 310 530)"/><circle cx="400" cy="400" r="20" fill="%2322262a"/></svg>',
    category: 'Art abstrait',
  },
  {
    id: 'cosmic-dark',
    name: 'Espace Profond & Étoiles',
    description: 'Atmosphère sombre texturée pour interfaces immersives',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800"><rect width="800" height="800" fill="%23121314"/><radialGradient id="star-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="%23ddeeac" stop-opacity="0.3"/><stop offset="100%" stop-color="%23121314" stop-opacity="0"/></radialGradient><circle cx="400" cy="400" r="380" fill="url(%23star-glow)"/><g fill="%23ffffff" opacity="0.7"><circle cx="200" cy="150" r="2"/><circle cx="580" cy="190" r="1.5"/><circle cx="320" cy="540" r="2.5"/><circle cx="680" cy="620" r="1"/><circle cx="150" cy="650" r="1.8"/><circle cx="450" cy="220" r="3"/><circle cx="620" cy="380" r="2"/></g></svg>',
    category: 'Textures',
  },
  {
    id: 'minimal-grid',
    name: 'Grille Blueprint Technique',
    description: 'Quadrillage subtil pour prototypes d’ingénierie et d’architecture',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800"><rect width="800" height="800" fill="%231a1c1e"/><defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="%2331363a" stroke-width="1"/></pattern></defs><rect width="800" height="800" fill="url(%23grid)"/><circle cx="400" cy="400" r="140" fill="none" stroke="%23ddeeac" stroke-width="1.5" stroke-dasharray="6 6"/></svg>',
    category: 'Technique',
  },
];
