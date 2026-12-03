# HydroLink - Application Mobile d'Irrigation Intelligente

Application mobile React pour la surveillance et l'automatisation de l'irrigation agricole, conçue pour fonctionner avec un ESP32.

## Technologies

- **React.js** - Framework frontend
- **Vite** - Build tool
- **React Router DOM** - Navigation
- **Lucide React** - Icônes
- **Recharts** - Graphiques
- **ESP32** - Microcontrôleur IoT

## Sécurité

L'application inclut plusieurs mesures de sécurité :

### Authentification
- Page de login avec validation des identifiants
- Token stocké dans localStorage
- Protection des routes via `ProtectedRoute`
- Déconnexion automatique

### Validation des données
- Validation des entrées utilisateur (email, mot de passe, valeurs numériques)
- Sanitization des données envoyées à l'ESP32
- Limites des valeurs acceptées (min/max)

### Communication sécurisée
- Headers HTTP appropriés
- Mode CORS activé
- Timeout sur les requêtes
- Gestion des erreurs

### Compte de démonstration
- Email: `zahara@hydrolink.com`
- Mot de passe: `test12`

## Structure du projet

```
src/
├── components/       # Composants réutilisables
│   ├── Card.jsx
│   ├── Navigation.jsx
│   ├── StatusCard.jsx
│   └── WaterLevel.jsx
├── pages/          # Pages de l'application
│   ├── Dashboard.jsx
│   ├── Champ.jsx
│   ├── Rapports.jsx
│   └── Parametres.jsx
├── services/       # Services API
│   ├── api.js
│   └── esp32.js
├── hooks/          # Hooks personnalisés
│   └── useSystemData.js
├── context/        # Context React
│   └── SystemContext.jsx
├── styles/         # Styles CSS
│   ├── variables.css
│   └── global.css
├── App.jsx
└── main.js
```

## Installation

```bash
npm install
```

## Configuration ESP32

Créez un fichier `.env` à la racine du projet :

```env
VITE_ESP32_URL=http://192.168.1.100
```

Remplacez `http://192.168.1.100` par l'adresse IP réelle de votre ESP32.

## Démarrage

```bash
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

## Fonctionnalités

### Dashboard (Accueil)
- Affichage du niveau d'eau en temps réel
- État de la pompe et de la vanne
- Humidité du sol
- Prochain arrosage programmé
- Indicateur de connexion ESP32

### Champ
- Informations sur la culture et la superficie
- Température et humidité du sol
- Contrôles manuels (arrosage, vanne)
- Carte du champ

### Rapports
- Graphiques de consommation d'eau
- Historique d'humidité
- Statistiques d'irrigation
- Économie d'eau estimée

### Paramètres
- Configuration des horaires d'irrigation
- Seuils d'alertes
- Gestion de la connexion ESP32
- Profil utilisateur

## Communication ESP32

L'application communique avec l'ESP32 via HTTP sur les endpoints suivants :

- `GET /` - Statut du système
- `GET /pompe` - Déclenchement pompe
- `GET /vanne?a=on|off` - Contrôle vanne
- `GET /prog?h=&m=&d=` - Programmation horaire
- `GET /prog?disable=1` - Désactivation programme

## Mode Démonstration

Si l'ESP32 n'est pas connecté, l'application fonctionne en mode démonstration avec des données simulées. Activez/désactivez ce mode depuis le Dashboard en cliquant sur l'icône WiFi.

## Palette de couleurs

- Vert foncé : `#14532D`
- Vert principal : `#16A34A`
- Vert clair : `#DCFCE7`
- Blanc : `#FFFFFF`
- Fond : `#F7F9F7`
- Texte : `#17231C`
- Gris secondaire : `#64748B`

## Build pour production

```bash
npm run build
```

## Notes importantes

- L'application est conçue pour être responsive (priorité mobile)
- Les données réelles ne sont affichées que lorsque l'ESP32 est connecté
- En mode déconnecté, un message d'alerte est affiché
- Le mode démonstration permet de tester l'interface sans ESP32
