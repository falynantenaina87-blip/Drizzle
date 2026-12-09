# Frame — Vos idées, en mouvement.

Atelier de prototypage animé, sans compte, conçu pour une utilisation locale. L’environnement de livraison est Next.js : **ce dépôt est une application web installable, pas un APK Kotlin/Room**. L’éditeur exporte du code Jetpack Compose et des projets portables.

## Architecture

- `src/domain/project.ts` : modèle versionné, interface `ProjectRepository`, validation des documents.
- `src/domain/motion.ts` : moteur indépendant de React (interpolation, couleurs, Bézier, ressort, rebond, trajectoire).
- `src/domain/seeds.ts` : trois exemples locaux, créés au premier lancement.
- `src/data/local/project-repository.ts` : implémentation active `LocalOnlyRepository`, transactions IndexedDB.
- `src/data/local/export.ts` : compression des images, rendu Canvas, GIF, vidéo, PNG, JSON et génération Kotlin.
- `src/data/remote/project-archive.ts` : adaptateur serveur facultatif ; aucune utilisation par l’autosauvegarde.
- `src/components/editor/use-project.ts` : état applicatif, transactions d’édition, historique et autosauvegarde.
- `src/components/editor/` : canevas, calques, inspecteur, timeline, fenêtres et contrôles accessibles.
- `src/db/schema.ts` : archive PostgreSQL en JSONB, via Drizzle.
- `src/app/api/projects/route.ts` : validation, création/mise à jour, lecture et suppression des copies serveur.
- `public/sw.js` : cache du shell et des ressources locales.

Le remplacement d’IndexedDB par Room dans une implémentation Android, ou l’ajout d’un adaptateur Retrofit/Ktor, se fait derrière une interface de dépôt équivalente. Une future synchronisation automatique doit avoir un ordonnanceur indépendant, une stratégie de conflit, une authentification et une isolation par compte. L’archive de démonstration actuelle est partagée dans cet espace de travail et n’est pas un coffre-fort privé.

## Fonctionnement hors ligne

Une première ouverture connectée est nécessaire pour télécharger le shell web. Le statut **Prêt pour le mode avion** confirme la préparation du cache. Ensuite, création, édition, lecture, import et export fonctionnent sans réseau. Aucune requête d’archive ne part sans action explicite.

Les cinq polices (Inter, Manrope, DM Sans, Space Grotesk, Lora) et leurs graisses sont hébergées localement. Les images importées sont décodées, réduites à 1 200 pixels et compressées localement en WebP avant stockage. Les SVG contenant du contenu actif ou des références externes sont refusés.

Les données sont enregistrées dans IndexedDB, pas dans un compte. Effacer les données du navigateur les supprime : exportez des fichiers JSON régulièrement. Les JSON exportés embarquent les images en base64.

## Édition

- Déplacement et redimensionnement direct, zoom, déplacement du canevas, rotation à deux doigts, magnétisme et haptique si disponible.
- États A/B et jusqu’à 16 états, liaison par ID stable, historique de 50 opérations.
- Réorganisation, masquage, verrouillage, groupement via sélection multiple (Maj/Ctrl + clic), composants réutilisables et variantes.
- Rectangles, cercles, polygones, lignes, texte et images locales.
- Propriétés géométriques, couleur/dégradé, opacité, coins indépendants, bordure, ombre et flou.
- Durée/délai par calque, cascade, manipulation des barres de timeline, courbes de Bézier, ressort, anticipation et rebond.
- Lecture/pause, scrubbing, vitesse 0,25×/0,5×/1×, boucle et ping-pong.
- Déclencheurs dans l’aperçu : toucher, appui long, glissement, automatique, secousse si le navigateur expose le capteur et l’autorisation.
- Panneaux rétractables sur téléphone, navigation clavier, ARIA, thèmes clair/sombre, contraste élevé, respect de `prefers-reduced-motion`.

## Exports locaux

- GIF : encodage gifenc directement dans le navigateur, rendu déterministe.
- Vidéo : Canvas + MediaRecorder, MP4 lorsque disponible, sinon WebM. Aucun transcodage distant.
- PNG : état courant.
- JSON : projet complet avec images intégrées, réimportable hors ligne.
- Kotlin : géométrie, opacité, couleur, ressorts et timings avec `updateTransition`. Les images sont fournies par des `ImageBitmap` locaux ; les effets avancés et polices restent conservés dans le JSON.

Cette version **ne prétend pas implémenter** Room, Compose comme moteur d’interface, Material You, MediaCodec/MediaMuxer, MediaStore ou un partage Android natif. Le partage utilise Web Share si disponible, sinon un téléchargement local. Les performances dépendent du navigateur et de l’appareil ; aucune cadence fixe à 120 Hz n’est garantie.

## Validation

- Génération des routes : `npx next typegen`
- Types : `npm exec tsc -- --noEmit --pretty false`
- Production : `npm run build`
- Schéma, après préparation de PostgreSQL : `npx drizzle-kit push`
- Vérification du serveur : `/api/health`
- Parcours navigateur : `node scripts/smoke.mjs`
- Exports et mode avion : `node scripts/verify-offline.mjs`

Les scripts navigateur nécessitent Chromium Playwright et un serveur de prévisualisation démarré sur le port 3000. Aucun service tiers, secret ou clé d’API n’est requis.
