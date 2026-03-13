# ⚡ Guide de démarrage rapide

## Installation en 3 étapes

### 1️⃣ Installer les dépendances

```bash
cd simple-comptabilite-app
npm run install-all
```

Cette commande installe automatiquement :
- Les dépendances backend (Express, SQLite, etc.)
- Les dépendances frontend (React, Vite, TailwindCSS, etc.)

### 2️⃣ Lancer l'application

```bash
npm run dev
```

Cette commande démarre simultanément :
- **Backend** sur http://localhost:5000
- **Frontend** sur http://localhost:3000

### 3️⃣ Ouvrir dans le navigateur

Ouvrir http://localhost:3000

✅ L'application est prête ! La base de données SQLite est créée automatiquement avec des données d'exemple.

---

## Commandes disponibles

### À la racine du projet

| Commande | Description |
|----------|-------------|
| `npm run install-all` | Installe toutes les dépendances (backend + frontend) |
| `npm run dev` | Lance backend + frontend en mode développement |
| `npm run server` | Lance uniquement le backend (port 5000) |
| `npm run client` | Lance uniquement le frontend (port 3000) |
| `npm run build` | Build le frontend pour la production |

### Dans le dossier client/

| Commande | Description |
|----------|-------------|
| `npm run dev` | Lance le serveur de développement Vite |
| `npm run build` | Build pour la production |
| `npm run preview` | Prévisualise le build de production |

---

## Vérification rapide

### Backend fonctionne ?
```bash
curl http://localhost:5000/api/health
```
Réponse attendue : `{"status":"OK","message":"Server is running"}`

### API transactions fonctionne ?
```bash
curl http://localhost:5000/api/transactions
```
Réponse attendue : Liste JSON des transactions

### Summary fonctionne ?
```bash
curl http://localhost:5000/api/transactions/summary
```
Réponse attendue : Objet JSON avec totalEntrees, totalSorties, solde, etc.

---

## Premiers pas dans l'application

1. **Consulter le dashboard**
   - Les 5 cartes en haut affichent les statistiques financières

2. **Ajouter une transaction**
   - Utiliser le formulaire à gauche
   - Choisir Entrée ou Sortie
   - Remplir tous les champs
   - Cliquer sur "Ajouter la transaction"

3. **Filtrer les transactions**
   - Utiliser la barre de recherche
   - Filtrer par type (Entrée/Sortie)
   - Filtrer par catégorie
   - Filtrer par plage de dates

4. **Modifier une transaction**
   - Cliquer sur l'icône crayon (✏️) dans le tableau
   - Le formulaire se remplit automatiquement
   - Modifier les champs souhaités
   - Cliquer sur "Mettre à jour"

5. **Supprimer une transaction**
   - Cliquer sur l'icône poubelle (🗑️)
   - Confirmer la suppression

---

## Structure des URLs

- **Frontend** : http://localhost:3000
- **Backend API** : http://localhost:5000/api
- **Health Check** : http://localhost:5000/api/health
- **Transactions** : http://localhost:5000/api/transactions
- **Summary** : http://localhost:5000/api/transactions/summary

---

## Données d'exemple

Au premier lancement, 11 transactions d'exemple sont créées :
- 4 entrées (salaire, vente, freelance, remboursement)
- 7 sorties (loyer, courses, factures, loisirs, transport, shopping)

Pour réinitialiser les données :
1. Arrêter le serveur
2. Supprimer `server/comptabilite.db`
3. Relancer le serveur

---

## Résolution de problèmes

### Port déjà utilisé
```bash
# Trouver le processus sur le port 5000
lsof -i :5000

# Tuer le processus
kill -9 <PID>
```

### Réinstaller les dépendances
```bash
# Supprimer node_modules
rm -rf node_modules client/node_modules

# Réinstaller
npm run install-all
```

### Réinitialiser la base de données
```bash
rm server/comptabilite.db
npm run server
```

---

## Technologies utilisées

- **React 18** - Interface utilisateur
- **Vite** - Build tool ultra-rapide
- **TailwindCSS** - Styles modernes
- **Node.js + Express** - Serveur backend
- **SQLite3** - Base de données légère
- **Axios** - Requêtes HTTP
- **Lucide React** - Icônes
- **Devise** - Ariary malgache (MGA)
- **Langue** - Français

---

## Support

Pour plus de détails, consulter :
- `README.md` - Documentation complète
- `ARBORESCENCE.md` - Structure du projet

Bon développement ! 🚀
