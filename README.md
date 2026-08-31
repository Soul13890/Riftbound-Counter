# Riftbound Counter

Petite app React Native (Expo) pour compter les points sur Riftbound, en 2 joueurs (1v1) ou 4 joueurs (2v2 par équipe, ou chacun pour soi).

## Règles reprises

- **1v1 (2 joueurs)** : premier à **8 points** gagne.
- **2v2 (4 joueurs, par équipe)** : premier à **11 points** gagne.
- **4 joueurs "chacun pour soi"** : objectif par défaut 8 points, modifiable.
- L'objectif de points est éditable avant de lancer la partie (au cas où une carte comme *Aspirant's Climb* change le seuil).

⚠️ Ce compteur suit uniquement le score — il n'applique pas la règle spécifique du "dernier point" (qui doit venir d'un hold ou d'un conquer complet). C'est à vous de l'appliquer en jeu ; une bannière "gagnant" s'affiche dès que le seuil est atteint.

## Interface

- Pas de noms de joueurs : les cartes de score sont anonymes, chacune a sa propre couleur de fond.
- Barre de contrôle condensée, flottante au centre de l'écran de score : réglages (⚙️), annuler le dernier point (↩️, désactivé s'il n'y a rien à annuler) et réinitialisation (↻).
- Chaque carte affiche le score en grand, avec en dessous 3 boutons pour marquer un point : **Conquer** (épée, rouge/orange), **Hold** (bouclier, vert), **Effect** (étoiles, bleu/violet). Les trois ajoutent +1 au score ; ils servent juste à distinguer visuellement la source du point.
- "Annuler" retire le dernier point marqué, tous joueurs confondus (utile en cas d'erreur de clic).

## Affichage des scores

- **1v1 et 2v2** : l'écran est coupé en 2 (haut/bas), chaque score occupe 50% de l'espace et est orienté pour faire face à son joueur (le score du haut est retourné à 180°). Ces modes restent libres en orientation (portrait ou paysage).
- **4 joueurs "chacun pour soi"** : l'écran est **forcé en mode paysage** (verrouillé via `expo-screen-orientation` dès qu'on lance ce mode, et déverrouillé en revenant aux réglages). Chaque score prend un coin de l'écran : la colonne de gauche est tournée pour faire face aux 2 joueurs assis à gauche du téléphone, la colonne de droite pour ceux de droite.
  - Si le sens de rotation gauche/droite est encore à l'envers une fois testé en vrai, il suffit d'inverser les valeurs `-90`/`90` dans `renderFourCornerLayout` (`App.js`).

## Installation

Prérequis : [Node.js](https://nodejs.org) (LTS récente) installé, et l'app **Expo Go** sur votre téléphone (App Store / Play Store) pour tester rapidement sans build natif.

```bash
cd riftbound-counter
npm install
npx expo start
```

Un QR code s'affiche dans le terminal : scannez-le avec l'app Expo Go (Android) ou l'appareil photo (iOS) pour lancer l'app sur votre téléphone.

Vous pouvez aussi lancer :
```bash
npx expo start --android   # émulateur Android
npx expo start --ios       # simulateur iOS (macOS uniquement)
npx expo start --web       # dans le navigateur
```

## Structure

- `App.js` — tout le code de l'app (écran de configuration + écran de score).
- `app.json` — configuration Expo (nom, orientation portrait, thème sombre).
- `package.json` — dépendances épinglées sur **Expo SDK 54** (React Native 0.81.5, React 19.1.0) car c'est la dernière version prise en charge par l'app Expo Go actuellement.

## Pistes d'évolution possibles

- Sauvegarder la partie en cours (AsyncStorage) pour ne pas perdre le score en fermant l'app.
- Historique des parties précédentes.
- Suivi des battlefields tenus/conquis, pas juste le score total.
- Vibration/son quand un joueur atteint l'objectif.
