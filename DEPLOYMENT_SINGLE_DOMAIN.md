# 🚀 Guide de déploiement - Un seul domaine (Sans CORS)

## 📋 URL de déploiement

**Domaine unique** : https://comp.mizara.io/

- Frontend : https://comp.mizara.io/
- Backend API : https://comp.mizara.io/api/

✅ **Avantage** : Pas de problème CORS car tout est sur le même domaine !

---

## 🏗️ Architecture

```
                    Internet
                       ↓
              https://comp.mizara.io
                       ↓
                  Nginx (Port 443)
                       ↓
        ┌──────────────┴──────────────┐
        ↓                             ↓
   Frontend                      Backend API
   (Fichiers statiques)          (Node.js:5001)
   /var/www/comptabilite         Reverse Proxy
   index.html, *.js, *.css       /api/* → localhost:5001
```

---

## 📦 Prérequis

- Serveur Linux (Ubuntu/Debian recommandé)
- Node.js v14+ installé
- Nginx installé
- Accès SSH au serveur
- Nom de domaine `comp.mizara.io` pointant vers votre serveur

---

## 🔧 Installation complète

### Étape 1 : Préparer le serveur

```bash
# Connexion SSH
ssh user@comp.mizara.io

# Mise à jour du système
sudo apt update && sudo apt upgrade -y

# Installer Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Installer Nginx
sudo apt install -y nginx

# Installer PM2 (gestionnaire de processus Node.js)
sudo npm install -g pm2

# Vérifier les installations
node --version
npm --version
nginx -v
pm2 --version
```

### Étape 2 : Transférer les fichiers

```bash
# Sur votre machine locale
cd /Applications/MAMP/htdocs/compta/simple-comptabilite-app

# Créer une archive
tar -czf comptabilite-app.tar.gz server/ package.json

# Transférer vers le serveur
scp comptabilite-app.tar.gz user@comp.mizara.io:/tmp/
```

### Étape 3 : Configurer le backend

```bash
# Sur le serveur
ssh user@comp.mizara.io

# Créer le dossier de l'application
sudo mkdir -p /opt/comptabilite-backend
cd /opt/comptabilite-backend

# Extraire les fichiers
sudo tar -xzf /tmp/comptabilite-app.tar.gz
sudo chown -R $USER:$USER /opt/comptabilite-backend

# Installer les dépendances
npm install --production

# Créer le fichier .env
cat > server/.env << EOF
PORT=5001
NODE_ENV=production
EOF

# Tester le backend
node server/index.js
# Ctrl+C pour arrêter

# Démarrer avec PM2
pm2 start server/index.js --name comptabilite-api
pm2 save
pm2 startup
```

### Étape 4 : Build et déployer le frontend

```bash
# Sur votre machine locale
cd /Applications/MAMP/htdocs/compta/simple-comptabilite-app/client

# Installer les dépendances
npm install

# Build de production
npm run build

# Transférer le dossier dist/ vers le serveur
scp -r dist/* user@comp.mizara.io:/tmp/frontend/
```

```bash
# Sur le serveur
ssh user@comp.mizara.io

# Créer le dossier web
sudo mkdir -p /var/www/comptabilite

# Copier les fichiers
sudo cp -r /tmp/frontend/* /var/www/comptabilite/

# Permissions
sudo chown -R www-data:www-data /var/www/comptabilite
sudo chmod -R 755 /var/www/comptabilite
```

### Étape 5 : Configurer Nginx

```bash
# Sur le serveur
# Copier la configuration Nginx fournie
sudo nano /etc/nginx/sites-available/comptabilite
```

Coller le contenu du fichier `nginx.conf` (fourni dans le projet), puis :

```bash
# Créer un lien symbolique
sudo ln -s /etc/nginx/sites-available/comptabilite /etc/nginx/sites-enabled/

# Supprimer la config par défaut
sudo rm /etc/nginx/sites-enabled/default

# Tester la configuration
sudo nginx -t

# Redémarrer Nginx
sudo systemctl restart nginx
```

### Étape 6 : Configurer SSL avec Let's Encrypt

```bash
# Installer Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtenir le certificat SSL
sudo certbot --nginx -d comp.mizara.io

# Suivre les instructions interactives
# Choisir : Redirect HTTP to HTTPS (option 2)

# Tester le renouvellement automatique
sudo certbot renew --dry-run
```

### Étape 7 : Vérification

```bash
# Vérifier que le backend tourne
pm2 status

# Vérifier les logs
pm2 logs comptabilite-api

# Tester l'API
curl http://localhost:5001/api/health

# Vérifier Nginx
sudo systemctl status nginx

# Tester depuis l'extérieur
curl https://comp.mizara.io/api/health
```

Ouvrir dans le navigateur : **https://comp.mizara.io/**

---

## 📁 Structure sur le serveur

```
/opt/comptabilite-backend/
├── server/
│   ├── index.js
│   ├── database.js
│   ├── routes/
│   │   └── transactions.js
│   ├── .env
│   └── comptabilite.db
├── package.json
└── node_modules/

/var/www/comptabilite/
├── index.html
├── assets/
│   ├── index-*.js
│   └── index-*.css
└── vite.svg

/etc/nginx/sites-available/
└── comptabilite
```

---

## 🔄 Mise à jour de l'application

### Backend

```bash
# Sur votre machine locale
cd /Applications/MAMP/htdocs/compta/simple-comptabilite-app
tar -czf comptabilite-backend-update.tar.gz server/ package.json
scp comptabilite-backend-update.tar.gz user@comp.mizara.io:/tmp/

# Sur le serveur
ssh user@comp.mizara.io
cd /opt/comptabilite-backend
tar -xzf /tmp/comptabilite-backend-update.tar.gz
npm install --production
pm2 restart comptabilite-api
```

### Frontend

```bash
# Sur votre machine locale
cd /Applications/MAMP/htdocs/compta/simple-comptabilite-app/client
npm run build
rsync -avz --delete dist/ user@comp.mizara.io:/var/www/comptabilite/

# Pas besoin de redémarrer quoi que ce soit !
```

---

## 🗄️ Sauvegarde de la base de données

### Script de sauvegarde automatique

```bash
# Sur le serveur
sudo nano /opt/backup-comptabilite.sh
```

Contenu du script :

```bash
#!/bin/bash
BACKUP_DIR="/var/backups/comptabilite"
DB_PATH="/opt/comptabilite-backend/server/comptabilite.db"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR
cp $DB_PATH $BACKUP_DIR/comptabilite_$DATE.db

# Garder seulement les 30 dernières sauvegardes
find $BACKUP_DIR -name "comptabilite_*.db" -mtime +30 -delete

echo "Backup completed: comptabilite_$DATE.db"
```

```bash
# Rendre exécutable
sudo chmod +x /opt/backup-comptabilite.sh

# Ajouter au crontab
sudo crontab -e

# Ajouter cette ligne (sauvegarde quotidienne à 2h du matin)
0 2 * * * /opt/backup-comptabilite.sh >> /var/log/comptabilite-backup.log 2>&1
```

---

## 📊 Monitoring et Logs

### Logs Backend

```bash
# Logs en temps réel
pm2 logs comptabilite-api

# Logs des 100 dernières lignes
pm2 logs comptabilite-api --lines 100

# Logs d'erreur uniquement
pm2 logs comptabilite-api --err
```

### Logs Nginx

```bash
# Logs d'accès
sudo tail -f /var/log/nginx/comptabilite-access.log

# Logs d'erreur
sudo tail -f /var/log/nginx/comptabilite-error.log
```

### Monitoring PM2

```bash
# Statut
pm2 status

# Monitoring en temps réel
pm2 monit

# Informations détaillées
pm2 info comptabilite-api
```

---

## 🔒 Sécurité

### Firewall

```bash
# Installer UFW
sudo apt install -y ufw

# Autoriser SSH
sudo ufw allow 22/tcp

# Autoriser HTTP et HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Activer le firewall
sudo ufw enable

# Vérifier le statut
sudo ufw status
```

### Permissions de la base de données

```bash
# S'assurer que seul le processus Node.js peut écrire
sudo chown $USER:$USER /opt/comptabilite-backend/server/comptabilite.db
chmod 644 /opt/comptabilite-backend/server/comptabilite.db
```

---

## 🐛 Dépannage

### Le backend ne démarre pas

```bash
# Vérifier les logs
pm2 logs comptabilite-api --lines 50

# Vérifier le port
sudo lsof -i :5001

# Redémarrer
pm2 restart comptabilite-api

# En cas de problème persistant
pm2 delete comptabilite-api
cd /opt/comptabilite-backend
pm2 start server/index.js --name comptabilite-api
```

### Nginx retourne 502 Bad Gateway

```bash
# Vérifier que le backend tourne
pm2 status

# Vérifier les logs Nginx
sudo tail -f /var/log/nginx/comptabilite-error.log

# Tester l'API directement
curl http://localhost:5001/api/health

# Redémarrer Nginx
sudo systemctl restart nginx
```

### Le frontend ne charge pas

```bash
# Vérifier les fichiers
ls -la /var/www/comptabilite/

# Vérifier les permissions
sudo chown -R www-data:www-data /var/www/comptabilite
sudo chmod -R 755 /var/www/comptabilite

# Vérifier la config Nginx
sudo nginx -t
```

### Erreur de base de données

```bash
# Vérifier que le fichier existe
ls -la /opt/comptabilite-backend/server/comptabilite.db

# Si absent, redémarrer le backend (il sera recréé)
pm2 restart comptabilite-api

# Restaurer depuis une sauvegarde
cp /var/backups/comptabilite/comptabilite_YYYYMMDD_HHMMSS.db /opt/comptabilite-backend/server/comptabilite.db
pm2 restart comptabilite-api
```

---

## ✅ Checklist de déploiement

- [ ] Serveur accessible via SSH
- [ ] Node.js et npm installés
- [ ] Nginx installé
- [ ] PM2 installé
- [ ] Backend déployé dans `/opt/comptabilite-backend/`
- [ ] Dépendances npm installées
- [ ] Fichier `.env` créé avec `PORT=5001` et `NODE_ENV=production`
- [ ] Backend démarré avec PM2
- [ ] PM2 configuré pour démarrage automatique
- [ ] Frontend buildé (`npm run build`)
- [ ] Fichiers frontend dans `/var/www/comptabilite/`
- [ ] Configuration Nginx créée
- [ ] Nginx redémarré sans erreur
- [ ] SSL configuré avec Let's Encrypt
- [ ] Firewall configuré (ports 22, 80, 443)
- [ ] Sauvegarde automatique configurée
- [ ] API testée : `curl https://comp.mizara.io/api/health`
- [ ] Site accessible : https://comp.mizara.io/
- [ ] Transactions fonctionnent (ajouter, modifier, supprimer)

---

## 🎯 Avantages de cette configuration

✅ **Pas de CORS** - Tout sur le même domaine  
✅ **Un seul certificat SSL** - Plus simple à gérer  
✅ **Performance** - Nginx sert les fichiers statiques directement  
✅ **Sécurité** - Backend non exposé directement  
✅ **Simplicité** - Une seule URL à retenir  
✅ **SEO friendly** - Pas de redirection cross-domain  

---

## 📞 Support

En cas de problème :
1. Vérifier les logs : `pm2 logs` et `sudo tail -f /var/log/nginx/error.log`
2. Tester l'API : `curl http://localhost:5001/api/health`
3. Vérifier la config Nginx : `sudo nginx -t`
4. Consulter `README.md` pour la documentation complète

Bon déploiement ! 🚀
