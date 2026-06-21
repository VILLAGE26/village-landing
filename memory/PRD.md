# Village — Landing Page

## Problem Statement
Reproduire fidèlement la maquette « Village Landing.html » (app d'aide à la gestion de la charge mentale du foyer) en améliorant la fluidité et le dynamisme du défilement, en s'inspirant du rendering de https://www.solance.app/, tout en conservant la palette/identité Village. Page d'atterrissage **statique uniquement** (frontend), en **français**.

## User Choices
- App Village = gestion de la charge mentale au sein du foyer.
- Landing statique (pas de backend).
- Rendering fluide/dynamique façon Solance, palette Village.
- Tous les assets fournis par l'utilisateur. **Aucune génération d'asset par l'agent.**

## Architecture
- React (CRA + craco) + Lenis (smooth scroll). Pas de backend utilisé.
- Page: `/app/frontend/src/pages/VillageLanding.js` (JSX porté depuis la maquette).
- CSS fourni intégré tel quel: `/app/frontend/src/styles/village-landing.css`.
- Assets statiques servis depuis `/app/frontend/public/village/`:
  - `assets/hero-family.png` (claymation, transparent), `assets/village-fresque.png`
  - 5 écrans agents `Alfred/Remi/Aristote/Fran/Meredith.html` + `village-system.jsx` (design system partagé, React+Babel standalone) — affichés en `<iframe>` dans les téléphones.
- Polices ajoutées dans `public/index.html`: Concert One, Baloo 2, Instrument Serif, Inter.

## Implemented (2026-06-19)
- Reproduction fidèle: header, hero (soleil, famille), sentier animé (tracé au scroll + marqueur lumineux), famille voyageuse le long du chemin, fresque village, intro 5 compagnons, 5 stops agents avec téléphones live, « Comment ça marche » (3 étapes), CTA final, footer.
- Fluidité « Solance »: défilement lissé Lenis + reveals au scroll + animations existantes (halos, anneaux, bob).
- Fix infra: `craco.config.js` patché pour compat webpack-dev-server v5 (conversion `onBefore/AfterSetupMiddleware` → `setupMiddlewares`, `https` → `server`).

## V2 itérations (2026-06-21)
- **Routing** : `/` = **V2** (preview par défaut), `/v2` = V2, `/v1` = V1 (intacte, conservée).
- **Cadrage iframes téléphones** : iframe corrigé à 430×924 (device 390 + padding) scale 0.6923, top:-27.7 left:-13.85 → le device remplit exactement le cadre 270×584, plus aucun rognage bas (boutons/tabbar visibles), halo derrière (z-index OK).
- **Hero** : téléphone menu recentré (left-1/2) dans un conteneur 440×600, ne passe plus sous le header ; famille clay devant en bas.
- **Section narrative** : encadrée dans une glass-card (hutte + blobs radiaux) au lieu de texte flottant.
- **Rail agents** : en-tête flottant top-left supprimé ; identité agent (emoji + nom + rôle) intégrée dans le panneau gauche ; gap réduit (max-w-5xl) ; dots de progression déplacés en bas centre.
- **« Trois temps »** : section épinglée (300vh) pilotée au scroll — étapes 1→2→3 s'allument avec couleur dédiée (bleu/rose/vert), ligne de progression qui se remplit. Composant `TroisTemps`.
- En attente : nouveau wording utilisateur ; « charge mentale » à conserver uniquement dans les metadata du site.

## V2 — DA "Foyer serein" (2026-06-19) — route `/v2`
- Nouvelle direction artistique propre, ancrée dans la VRAIE DA de l'app (DESIGN-MANIFEST.md fourni): glassmorphism pastel, fonds multi-radiaux + blobs, Instrust Serif italic, logo hutte sauge, teintes par agent.
- Routing ajouté dans `App.js` (react-router): `/` = V1 intacte, `/v2` = V2. V1 non modifiée.
- Mécanique scroll signature: **rail horizontal épinglé (sticky + framer-motion useScroll/useTransform)** qui fait défiler les 5 compagnons; header/dots/teinte de fond se synchronisent à l'agent actif; chaque panneau montre l'écran réel de l'app (iframe) + bénéfices issus des features réelles.
- Sections: hero (écran Menu réel), bande "charge mentale", intro compagnons, rail agents, écosystème (Calendrier/Tâches/Activité réels), 3 temps, esprit village, CTA final, footer. Textes FR (réutilisés + nouveaux).
- Fichiers app servis depuis `public/village/` (menu/calendrier/activite/taches.html statiques + 5 écrans agents). `src/pages/VillageV2.js`, `src/styles/v2.css`.
- Fix sticky: `overflow-x: clip` sur `.v2-root` + override `body.overflowX` (le CSS V1 global cassait `position: sticky`).

## Backlog / Next
- P1: Vérifier le rendu mobile réel (<860px) — la maquette stack les colonnes; à valider sur device.
- P2: Rendre les CTA « Créer mon Village » fonctionnels (waitlist/lead capture) si un backend est souhaité plus tard.
- P2: Optimiser le poids (les iframes agents compilent du Babel à la volée) — pré-compiler en build pour la prod.
