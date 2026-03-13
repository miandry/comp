# 🚀 Guide de déploiement - Simple Comptabilité App

## 📋 URLs de déploiement

- **Backend API** : https://cserver.mizara.io/
- **Frontend** : https://comp.mizara.io/

---

## 🔧 Configuration requise

### Backend (cserver.mizara.io)

1. **Serveur Node.js** avec :
   - Node.js v14+
   - npm ou yarn
   - Accès en écriture pour la base de données SQLite

2. **Variables d'environnement** :
   ```bash
   PORT=80
   NODE_ENV=production
   FRONTEND_URL=https://comp.mizara.io
   ```

### Frontend (comp.mizara.io)

1. **Serveur web statique** (Nginx, Apache, ou CDN)
2. **Variables d'environnement de build** :
   ```bash
   VITE_API_URL=https://cserver.mizara.io
   ```

---

## 📦 Déploiement du Backend

### Étape 1 : Préparer les fichiers

```bash
# Sur votre machine locale
cd simple-comptabilite-app

# Installer les dépendances
npm install

# Créer le fichier .env pour la production
cp server/.env.production server/.env
```

### Étape 2 : Transférer les fichiers sur le serveur

Transférer les fichiers suivants vers **cserver.mizara.io** :

```
server/
├── index.js
├── database.js
├── routes/
│   └── transactions.js
├── .env
└── comptabilite.db (optionnel, sera créé automatiquement)

package.json
node_modules/ (ou installer sur le serveur)
```

### Étape 3 : Configuration sur le serveur

```bash
# SSH vers cserver.mizara.io
ssh user@cserver.mizara.io

# Aller dans le dossier de l'application
cd /path/to/simple-comptabilite-app

# Installer les dépendances (si non transférées)
npm install

# Vérifier le fichier .env
cat server/.env
# Doit contenir :
# PORT=80
# NODE_ENV=production
# FRONTEND_URL=https://comp.mizara.io
```

### Étape 4 : Lancer le serveur

#### Option A : Avec PM2 (recommandé)

```bash
# Installer PM2 globalement
npm install -g pm2

# Lancer l'application
pm2 start server/index.js --name "comptabilite-api"

# Sauvegarder la configuration PM2
pm2 save

# Configurer le démarrage automatique
pm2 startup
```

#### Option B : Avec systemd

Créer `/etc/systemd/system/comptabilite-api.service` :

```ini
[Unit]
Description=Comptabilite API Server
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/path/to/simple-comptabilite-app
ExecStart=/usr/bin/node server/index.js
Restart=on-failure
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

Puis :

```bash
sudo systemctl enable comptabilite-api
sudo systemctl start comptabilite-api
sudo systemctl status comptabilite-api
```

### Étape 5 : Vérifier le backend

```bash
# Tester l'API
curl https://cserver.mizara.io/api/health

# Réponse attendue :
# {"status":"OK","message":"Server is running"}
```

---

## 🎨 Déploiement du Frontend

### Étape 1 : Build de production

```bash
# Sur votre machine locale
cd simple-comptabilite-app/client

# Installer les dépendances
npm install

# Build pour la production
npm run build

# Les fichiers sont générés dans client/dist/
```

### Étape 2 : Configuration Nginx (recommandé)

Sur **comp.mizara.io**, créer `/etc/nginx/sites-available/comptabilite` :

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name comp.mizara.io;

    # Redirection HTTPS (si SSL configuré)
    # return 301 https://$server_name$request_uri;

    root /var/www/comptabilite;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache des assets statiques
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

Activer le site :

```bash
sudo ln -s /etc/nginx/sites-available/comptabilite /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### Étape 3 : Transférer les fichiers

```bash
# Depuis votre machine locale
cd simple-comptabilite-app/client

# Transférer le dossier dist/ vers le serveur
scp -r dist/* user@comp.mizara.io:/var/www/comptabilite/

# Ou avec rsync
rsync -avz dist/ user@comp.mizara.io:/var/www/comptabilite/
```

### Étape 4 : Permissions

```bash
# Sur comp.mizara.io
sudo chown -R www-data:www-data /var/www/comptabilite
sudo chmod -R 755 /var/www/comptabilite
```

### Étape 5 : Vérifier le frontend

Ouvrir https://comp.mizara.io dans le navigateur.

---

## 🔒 Configuration SSL (HTTPS)

### Avec Let's Encrypt (Certbot)

```bash
# Installer Certbot
sudo apt install certbot python3-certbot-nginx

# Obtenir les certificats SSL
sudo certbot --nginx -d comp.mizara.io
sudo certbot --nginx -d cserver.mizara.io

# Renouvellement automatique
sudo certbot renew --dry-run
```

---

## 🗄️ Base de données

### Sauvegarde automatique

Créer un script de sauvegarde `/opt/backup-db.sh` :

```bash
#!/bin/bash
BACKUP_DIR="/var/backups/comptabilite"
DB_PATH="/path/to/simple-comptabilite-app/server/comptabilite.db"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR
cp $DB_PATH $BACKUP_DIR/comptabilite_$DATE.db

# Garder seulement les 30 dernières sauvegardes
find $BACKUP_DIR -name "comptabilite_*.db" -mtime +30 -delete
```

Ajouter au crontab :

```bash
# Sauvegarde quotidienne à 2h du matin
0 2 * * * /opt/backup-db.sh
```

---

## 📊 Monitoring

### Logs du backend

```bash
# Avec PM2
pm2 logs comptabilite-api

# Avec systemd
sudo journalctl -u comptabilite-api -f
```

### Logs Nginx

```bash
# Logs d'accès
sudo tail -f /var/log/nginx/access.log

# Logs d'erreur
sudo tail -f /var/log/nginx/error.log
```

---

## 🔄 Mise à jour de l'application

### Backend

```bash
# Sur le serveur
cd /path/to/simple-comptabilite-app

# Pull les changements (si Git)
git pull origin main

# Installer les nouvelles dépendances
npm install

# Redémarrer le serveur
pm2 restart comptabilite-api
# ou
sudo systemctl restart comptabilite-api
```

### Frontend

```bash
# Sur votre machine locale
cd simple-comptabilite-app/client
npm run build

# Transférer vers le serveur
rsync -avz dist/ user@comp.mizara.io:/var/www/comptabilite/
```

---

## ✅ Checklist de déploiement

### Backend (cserver.mizara.io)

- [ ] Node.js installé
- [ ] Dépendances npm installées
- [ ] Fichier `.env` configuré avec les bonnes variables
- [ ] Port 80 (ou autre) ouvert dans le firewall
- [ ] CORS configuré pour accepter comp.mizara.io
- [ ] PM2 ou systemd configuré pour le démarrage automatique
- [ ] SSL/HTTPS configuré (optionnel mais recommandé)
- [ ] Sauvegarde automatique de la base de données configurée
- [ ] API testée : `curl https://cserver.mizara.io/api/health`

### Frontend (comp.mizara.io)

- [ ] Build de production créé (`npm run build`)
- [ ] Fichiers transférés vers `/var/www/comptabilite/`
- [ ] Nginx configuré et redémarré
- [ ] Variable `VITE_API_URL` correctement définie
- [ ] SSL/HTTPS configuré (optionnel mais recommandé)
- [ ] Site accessible : https://comp.mizara.io
- [ ] API calls fonctionnent (vérifier dans la console du navigateur)

---

## 🐛 Dépannage

### Le backend ne démarre pas

```bash
# Vérifier les logs
pm2 logs comptabilite-api --lines 100

# Vérifier le port
sudo lsof -i :80

# Vérifier les permissions de la base de données
ls -la server/comptabilite.db
```

### Le frontend ne se connecte pas au backend

1. Vérifier la console du navigateur (F12)
2. Vérifier que `VITE_API_URL` est correctement défini dans le build
3. Vérifier la configuration CORS du backend
4. Tester l'API directement : `curl https://cserver.mizara.io/api/health`

### Erreur CORS

Vérifier que `FRONTEND_URL` dans le `.env` du backend correspond exactement à l'URL du frontend :

```bash
# Dans server/.env
FRONTEND_URL=https://comp.mizara.io
```

---

## 📞 Support

Pour toute question ou problème, consulter :
- `README.md` - Documentation complète
- `QUICK_START.md` - Guide de démarrage rapide
- Logs du serveur pour diagnostiquer les erreurs

Bon déploiement ! 🚀
