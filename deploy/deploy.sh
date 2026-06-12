#!/bin/bash
# MedPrecision — Deploy latest release
set -euo pipefail

APP_DIR="/var/www/medprecision"
cd "$APP_DIR"

echo "==> Pulling latest code..."
git pull origin main

echo "==> Installing PHP dependencies..."
composer install --no-dev --optimize-autoloader --no-interaction

echo "==> Installing Node dependencies & building frontend..."
npm ci
npm run build

echo "==> Running migrations..."
php artisan migrate --force

echo "==> Caching config/routes/views..."
php artisan config:cache
php artisan route:cache
php artisan view:cache

echo "==> Restarting queue worker..."
sudo systemctl restart medprecision-queue || true

echo "==> Reloading Nginx..."
sudo nginx -t && sudo systemctl reload nginx

echo "==> Deploy complete at $(date)"
