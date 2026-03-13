# 💰 Simple Comptabilité App

Application web de comptabilité simple et moderne pour gérer vos finances personnelles.

## 🚀 Fonctionnalités

- ✅ Enregistrer les entrées d'argent
- ✅ Enregistrer les sorties d'argent
- ✅ Afficher la liste complète des opérations
- ✅ Rechercher et filtrer les opérations (par type, catégorie, date, mot-clé)
- ✅ Modifier une opération existante
- ✅ Supprimer une opération
- ✅ Dashboard avec cartes de résumé :
  - Total des entrées
  - Total des sorties
  - Solde actuel
  - Total aujourd'hui
  - Total du mois en cours

## 🛠️ Technologies utilisées

### Backend
- **Node.js** - Runtime JavaScript
- **Express** - Framework web
- **SQLite3** - Base de données légère
- **CORS** - Gestion des requêtes cross-origin

### Frontend
- **React 18** - Bibliothèque UI
- **Vite** - Build tool moderne et rapide
- **TailwindCSS** - Framework CSS utility-first
- **Axios** - Client HTTP
- **Lucide React** - Icônes modernes
- **Devise** - Ariary malgache (MGA)
- **Langue** - Français

## 📁 Structure du projet

```
simple-comptabilite-app/
├── server/
│   ├── index.js              # Point d'entrée du serveur
│   ├── database.js           # Configuration SQLite + données exemple
│   ├── routes/
│   │   └── transactions.js   # Routes API
│   └── comptabilite.db       # Base de données (créée automatiquement)
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── SummaryCards.jsx
│   │   │   ├── SearchFilters.jsx
│   │   │   ├── TransactionForm.jsx
│   │   │   └── TransactionList.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
├── package.json
└── README.md
```

## 📊 Modèle de données

### Transaction
```javascript
{
  id: INTEGER,              // Auto-incrémenté
  type: TEXT,              // 'entree' ou 'sortie'
  amount: REAL,            // Montant en Ariary (MGA)
  description: TEXT,       // Description de la transaction
  category: TEXT,          // Catégorie (Salaire, Logement, etc.)
  date_operation: TEXT,    // Date de l'opération (YYYY-MM-DD)
  created_at: TEXT         // Date de création (auto)
}
```

## 🔌 API Endpoints

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/transactions` | Récupérer toutes les transactions (avec filtres optionnels) |
| GET | `/api/transactions/summary` | Récupérer le résumé financier |
| POST | `/api/transactions` | Créer une nouvelle transaction |
| PUT | `/api/transactions/:id` | Modifier une transaction |
| DELETE | `/api/transactions/:id` | Supprimer une transaction |

### Paramètres de filtrage (GET /api/transactions)
- `search` - Recherche dans description et catégorie
- `type` - Filtrer par type (entree/sortie)
- `category` - Filtrer par catégorie
- `startDate` - Date de début (YYYY-MM-DD)
- `endDate` - Date de fin (YYYY-MM-DD)

## 🚀 Installation et lancement

### Prérequis
- Node.js (version 14 ou supérieure)
- npm ou yarn

### Installation complète

```bash
# Cloner ou télécharger le projet
cd simple-comptabilite-app

# Installer toutes les dépendances (backend + frontend)
npm run install-all
```

### Lancement en mode développement

#### Option 1 : Lancer backend et frontend simultanément
```bash
npm run dev
```

#### Option 2 : Lancer séparément

**Terminal 1 - Backend :**
```bash
npm run server
```
Le serveur démarre sur http://localhost:5000

**Terminal 2 - Frontend :**
```bash
npm run client
```
L'application démarre sur http://localhost:3000

### Build pour production

```bash
# Build du frontend
npm run build
```

Les fichiers de production seront dans `client/dist/`

## 📝 Données d'exemple

Au premier lancement, la base de données est automatiquement créée avec des données d'exemple :
- Salaire mensuel
- Loyer
- Courses alimentaires
- Factures (électricité, internet)
- Loisirs
- Freelance
- Etc.

## 🎨 Interface utilisateur

L'interface est conçue pour être :
- **Moderne** - Design épuré avec TailwindCSS
- **Responsive** - Fonctionne sur mobile, tablette et desktop
- **Intuitive** - Navigation simple et rapide
- **Visuelle** - Cartes colorées pour les statistiques
- **Efficace** - Formulaire à gauche, liste à droite

## 🔧 Configuration

### Port du serveur
Par défaut : `5000`

Pour changer, définir la variable d'environnement :
```bash
PORT=8080 npm run server
```

### Port du client
Par défaut : `3000`

Pour changer, modifier `client/vite.config.js`

## 📱 Utilisation

1. **Ajouter une transaction**
   - Sélectionner le type (Entrée/Sortie)
   - Remplir le montant, description, catégorie et date
   - Cliquer sur "Ajouter la transaction"

2. **Modifier une transaction**
   - Cliquer sur l'icône crayon dans la liste
   - Modifier les champs dans le formulaire
   - Cliquer sur "Mettre à jour"

3. **Supprimer une transaction**
   - Cliquer sur l'icône poubelle
   - Confirmer la suppression

4. **Rechercher/Filtrer**
   - Utiliser la barre de recherche pour chercher par mot-clé
   - Filtrer par type, catégorie ou plage de dates
   - Cliquer sur "Réinitialiser les filtres" pour tout effacer

## 🐛 Dépannage

### Le serveur ne démarre pas
- Vérifier que le port 5000 n'est pas déjà utilisé
- Vérifier que les dépendances sont installées : `npm install`

### Le client ne se connecte pas à l'API
- Vérifier que le serveur backend est démarré
- Vérifier la configuration du proxy dans `client/vite.config.js`

### Erreur de base de données
- Supprimer le fichier `server/comptabilite.db` et redémarrer le serveur
- La base sera recréée automatiquement avec les données d'exemple

## 📄 Licence

MIT

## 👨‍💻 Auteur

Application développée avec ❤️ pour une gestion financière simple et efficace.
