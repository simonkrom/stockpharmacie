#!/bin/bash

echo "Déploiement de l'application PharmaStock..."

# Mettre à jour le code
git pull origin main

# Installer les dépendances
npm install

# Construire le frontend (si nécessaire)
cd frontend
npm install
npm run build
cd ..

# Redémarrer le service
pm2 restart pharmastock

echo "Déploiement terminé."