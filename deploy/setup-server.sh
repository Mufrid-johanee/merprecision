#!/bin/bash
# MedPrecision — Fresh Ubuntu 22.04 server setup
set -euo pipefail

echo "==> Updating system..."
sudo apt-get update -y
sudo apt-get upgrade -y

echo "==> Installing PHP 8.2..."
sudo apt-get install -y software-properties-common
sudo add-apt-repository -y ppa:ondrej/php
sudo apt-get update -y
sudo apt-get install -y \
  php8.2-fpm php8.2-cli php8.2-mysql php8.2-xml php8.2-mbstring \
  php8.2-curl php8.2-zip php8.2-bcmath php8.2-gd php8.2-intl \
  php8.2-redis unzip git curl

echo "==> Installing MySQL 8..."
sudo apt-get install -y mysql-server

echo "==> Installing Redis..."
sudo apt-get install -y redis-server
sudo systemctl enable redis-server
sudo systemctl start redis-server

echo "==> Installing Nginx..."
sudo apt-get install -y nginx
sudo systemctl enable nginx

echo "==> Installing Composer..."
curl -sS https://getcomposer.org/installer | php
sudo mv composer.phar /usr/local/bin/composer

echo "==> Installing Node.js 20..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

echo "==> Installing Certbot..."
sudo apt-get install -y certbot python3-certbot-nginx

echo "==> Configuring UFW firewall..."
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

echo "==> Creating app directory..."
sudo mkdir -p /var/www/medprecision
sudo chown -R "$USER:$USER" /var/www/medprecision

echo "==> Setup complete. Next steps:"
echo "  1. Clone repo to /var/www/medprecision"
echo "  2. Copy .env.production to .env and configure"
echo "  3. Run deploy/deploy.sh"
echo "  4. sudo certbot --nginx -d yourdomain.com -d api.yourdomain.com"
