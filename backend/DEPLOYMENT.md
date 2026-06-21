# Afritechbizhub Backend Production Deployment

This guide deploys Directus with PostgreSQL on a Hostinger VPS using Node.js, PM2, Nginx, and Certbot SSL.

Example backend domain:

```txt
api.afritechbizhub.com
```

Example app directory:

```txt
/var/www/afritech-backend
```

Use a non-root Linux user for the app process. The examples below use `afritech`.

## 1. Server Preparation

SSH into the VPS as root or a sudo user:

```bash
ssh root@YOUR_SERVER_IP
```

Update packages and install core tools:

```bash
apt update
apt upgrade -y
apt install -y curl git nginx postgresql postgresql-contrib ufw unzip
```

Install Node.js LTS:

```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | bash -
apt install -y nodejs
node -v
npm -v
```

Install PM2:

```bash
npm install -g pm2
```

Create the app user:

```bash
adduser afritech
usermod -aG sudo afritech
mkdir -p /var/www/afritech-backend
mkdir -p /var/log/afritech-directus
chown -R afritech:afritech /var/www/afritech-backend /var/log/afritech-directus
```

Firewall baseline:

```bash
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw enable
ufw status
```

## 2. PostgreSQL Setup

Create the production database and user:

```bash
sudo -u postgres psql
```

Inside `psql`:

```sql
CREATE DATABASE afritechbizhub_directus;
CREATE USER afritechbizhub_directus WITH ENCRYPTED PASSWORD 'REPLACE_WITH_A_LONG_RANDOM_PASSWORD';
GRANT ALL PRIVILEGES ON DATABASE afritechbizhub_directus TO afritechbizhub_directus;
\c afritechbizhub_directus
GRANT ALL ON SCHEMA public TO afritechbizhub_directus;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO afritechbizhub_directus;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO afritechbizhub_directus;
\q
```

Keep PostgreSQL bound to localhost unless remote database access is explicitly required. Check:

```bash
ss -tulpn | grep 5432
```

## 3. Directus Setup

Switch to the app user:

```bash
su - afritech
```

Clone the backend project:

```bash
git clone YOUR_REPOSITORY_URL /var/www/afritech-backend
cd /var/www/afritech-backend
```

Install production dependencies:

```bash
npm install
npm install directus pg
```

Create production folders:

```bash
mkdir -p uploads extensions snapshots
```

Create the production environment file:

```bash
cp .env.production.example .env
nano .env
```

Required production values:

```env
HOST=127.0.0.1
PORT=8055
PUBLIC_URL=https://api.afritechbizhub.com
DATABASE_HOST=127.0.0.1
DB_HOST=127.0.0.1
CORS_ORIGIN=https://afritechbizhub.com,https://www.afritechbizhub.com,https://your-vercel-project.vercel.app
STORAGE_LOCAL_ROOT=/var/www/afritech-backend/uploads
```

Generate `KEY` and `SECRET`:

```bash
openssl rand -hex 32
openssl rand -hex 32
```

Run Directus bootstrap/migrations once:

```bash
npx directus bootstrap
```

Apply the Afritechbizhub schema, permissions, and optional seed data:

```bash
npm run schema:apply
npm run permissions:apply
npm run seed:cms
```

Do not run seed data in final production once real editorial content exists.

## 4. PM2 Setup

Update `ecosystem.config.js` if your app path differs from `/var/www/afritech-backend`.

Start Directus:

```bash
pm2 start ecosystem.config.js
pm2 status
pm2 logs afritech-directus
```

Enable PM2 startup:

```bash
pm2 startup systemd -u afritech --hp /home/afritech
```

Run the command PM2 prints, then save the process list:

```bash
pm2 save
```

Useful commands:

```bash
pm2 restart afritech-directus
pm2 reload afritech-directus
pm2 stop afritech-directus
pm2 logs afritech-directus
```

## 5. Nginx Reverse Proxy

Create the Nginx site:

```bash
sudo nano /etc/nginx/sites-available/afritech-directus
```

Sample config:

```nginx
server {
  listen 80;
  listen [::]:80;
  server_name api.afritechbizhub.com;

  client_max_body_size 25M;

  location / {
    proxy_pass http://127.0.0.1:8055;
    proxy_http_version 1.1;

    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;

    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";

    proxy_read_timeout 300;
    proxy_connect_timeout 300;
    proxy_send_timeout 300;
  }
}
```

Enable and test:

```bash
sudo ln -s /etc/nginx/sites-available/afritech-directus /etc/nginx/sites-enabled/afritech-directus
sudo nginx -t
sudo systemctl reload nginx
```

Point the DNS `A` record for `api.afritechbizhub.com` to the VPS IP before SSL setup.

## 6. SSL Setup

Install Certbot:

```bash
sudo apt install -y certbot python3-certbot-nginx
```

Generate SSL:

```bash
sudo certbot --nginx -d api.afritechbizhub.com
```

Choose the redirect option to force HTTPS.

Test renewal:

```bash
sudo certbot renew --dry-run
```

Certbot installs an auto-renew timer. Confirm:

```bash
systemctl list-timers | grep certbot
```

## 7. Frontend Connection

In Vercel, set:

```env
NEXT_PUBLIC_DIRECTUS_URL=https://api.afritechbizhub.com
```

Redeploy the frontend after setting the variable.

Confirm public API behavior:

```bash
curl "https://api.afritechbizhub.com/items/articles?filter[status][_eq]=published&limit=1"
curl -i "https://api.afritechbizhub.com/items/newsletter_subscribers"
```

The first request should return published content. The second should return `403`.

## 8. Backup Strategy

Create backup directories:

```bash
sudo mkdir -p /var/backups/afritech/postgres /var/backups/afritech/uploads
sudo chown -R afritech:afritech /var/backups/afritech
```

Daily PostgreSQL backup:

```bash
pg_dump -U afritechbizhub_directus -h 127.0.0.1 afritechbizhub_directus | gzip > /var/backups/afritech/postgres/afritech_$(date +%F_%H-%M).sql.gz
```

Weekly uploads backup:

```bash
tar -czf /var/backups/afritech/uploads/uploads_$(date +%F_%H-%M).tar.gz -C /var/www/afritech-backend uploads
```

Add cron jobs as the `afritech` user:

```bash
crontab -e
```

Example schedule:

```cron
0 2 * * * pg_dump -U afritechbizhub_directus -h 127.0.0.1 afritechbizhub_directus | gzip > /var/backups/afritech/postgres/afritech_$(date +\%F_\%H-\%M).sql.gz
0 3 * * 0 tar -czf /var/backups/afritech/uploads/uploads_$(date +\%F_\%H-\%M).tar.gz -C /var/www/afritech-backend uploads
30 3 * * * find /var/backups/afritech/postgres -type f -mtime +14 -delete
30 4 * * 0 find /var/backups/afritech/uploads -type f -mtime +60 -delete
```

Copy backups outside the server when possible:

```bash
rsync -avz /var/backups/afritech/ backup-user@backup-host:/backups/afritech/
```

Test database restore on a staging database:

```bash
gunzip -c /var/backups/afritech/postgres/afritech_YYYY-MM-DD_HH-MM.sql.gz | psql -U afritechbizhub_directus -h 127.0.0.1 afritechbizhub_directus_staging
```

## 9. Security Checklist

- Use strong `KEY` and `SECRET`.
- Use a long, unique database password.
- Never commit production `.env`.
- Keep PostgreSQL private and bound to localhost.
- Use HTTPS only.
- Restrict `CORS_ORIGIN` to the production frontend domains.
- Confirm public permissions expose only published/active content.
- Confirm drafts, review content, subscribers, and contact messages are not publicly readable.
- Avoid running Directus as root.
- Keep Ubuntu, Node.js, Nginx, PostgreSQL, PM2, and Directus updated intentionally.
- Use server firewall rules.
- Consider restricting `/admin` access by IP if the editorial team has stable IPs.
- Enable regular off-server backups.
- Test the restore process before launch.

## 10. Deployment Checklist

- DNS `api.afritechbizhub.com` points to the VPS IP.
- Node.js LTS installed.
- PostgreSQL installed and database/user created.
- Nginx installed and proxying to `127.0.0.1:8055`.
- PM2 installed and running `afritech-directus`.
- `.env` contains production secrets and production `PUBLIC_URL`.
- `CORS_ORIGIN` contains the Vercel frontend URL and production domain.
- Directus bootstrap completed.
- Schema and permissions applied.
- SSL certificate issued and HTTPS redirect enabled.
- Public article API returns published content.
- Draft article API does not expose draft/review records.
- Newsletter and contact data are create-only for public users.
- Backups run successfully.
- Frontend Vercel env uses `NEXT_PUBLIC_DIRECTUS_URL=https://api.afritechbizhub.com`.
