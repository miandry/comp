# 📂 Arborescence du projet Simple Comptabilité App

```
simple-comptabilite-app/
│
├── 📄 package.json                    # Dépendances et scripts racine
├── 📄 README.md                       # Documentation complète
├── 📄 .gitignore                      # Fichiers à ignorer par Git
├── 📄 ARBORESCENCE.md                 # Ce fichier
│
├── 📁 server/                         # BACKEND (Node.js + Express + SQLite)
│   ├── 📄 index.js                    # Point d'entrée du serveur Express
│   ├── 📄 database.js                 # Configuration SQLite + initialisation + données exemple
│   ├── 📄 comptabilite.db             # Base de données SQLite (créée automatiquement)
│   │
│   └── 📁 routes/
│       └── 📄 transactions.js         # Routes API pour les transactions
│                                      # - GET /api/transactions
│                                      # - GET /api/transactions/summary
│                                      # - POST /api/transactions
│                                      # - PUT /api/transactions/:id
│                                      # - DELETE /api/transactions/:id
│
└── 📁 client/                         # FRONTEND (React + Vite + TailwindCSS)
    ├── 📄 package.json                # Dépendances frontend
    ├── 📄 index.html                  # Point d'entrée HTML
    ├── 📄 vite.config.js              # Configuration Vite + proxy API
    ├── 📄 tailwind.config.js          # Configuration TailwindCSS
    ├── 📄 postcss.config.js           # Configuration PostCSS
    │
    └── 📁 src/
        ├── 📄 main.jsx                # Point d'entrée React
        ├── 📄 App.jsx                 # Composant principal (logique + état)
        ├── 📄 index.css               # Styles globaux + TailwindCSS
        │
        └── 📁 components/             # Composants React
            ├── 📄 Header.jsx          # En-tête avec logo et titre
            ├── 📄 SummaryCards.jsx    # 5 cartes de résumé financier
            ├── 📄 SearchFilters.jsx   # Barre de recherche et filtres
            ├── 📄 TransactionForm.jsx # Formulaire ajout/modification
            └── 📄 TransactionList.jsx # Tableau des transactions
```

## 📋 Description des fichiers principaux

### Backend (server/)

| Fichier | Description |
|---------|-------------|
| `index.js` | Serveur Express, middlewares CORS, routes API |
| `database.js` | Connexion SQLite, création table, insertion données exemple |
| `routes/transactions.js` | Endpoints CRUD + summary avec filtres et recherche |

### Frontend (client/src/)

| Fichier | Description |
|---------|-------------|
| `App.jsx` | État global, appels API, gestion CRUD |
| `Header.jsx` | En-tête avec icône Wallet et titre |
| `SummaryCards.jsx` | 5 cartes : Entrées, Sorties, Solde, Aujourd'hui, Ce mois |
| `SearchFilters.jsx` | Recherche + filtres (type, catégorie, dates) |
| `TransactionForm.jsx` | Formulaire avec validation, mode ajout/édition |
| `TransactionList.jsx` | Tableau responsive avec actions modifier/supprimer |

## 🎯 Flux de données

```
User Interface (React)
        ↓
    App.jsx (État + Logique)
        ↓
    Axios HTTP Requests
        ↓
    Vite Proxy (:3000 → :5000)
        ↓
    Express Server (:5000)
        ↓
    Routes (/api/transactions)
        ↓
    SQLite Database (comptabilite.db)
```

## 📦 Dépendances

### Backend
- express
- cors
- sqlite3
- body-parser
- concurrently (dev)

### Frontend
- react
- react-dom
- axios
- lucide-react
- vite
- tailwindcss
- autoprefixer
- postcss
