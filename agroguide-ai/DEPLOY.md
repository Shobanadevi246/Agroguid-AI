# Public deployment (HTTPS is required for microphone, camera/QR scan, and service worker)

## Option A – Render.com (easiest)
1. Push this folder to a GitHub repo.
2. Render > New > Blueprint > select the repo (uses `render.yaml`).
3. Fill the secret env vars: `ADMIN_PASSWORD`, `EXPERT_PASSWORD`, `ANTHROPIC_API_KEY`, `WHATSAPP_COMMUNITY_URL`, `EXPERT_PHONE`.
4. Open the https URL Render gives you. Add your own domain under Settings > Custom Domains.
Data (users, progress) is stored on the 1 GB disk at `/var/data` – needs the paid "starter" instance. Free plan loses data on restart.

## Option B – Railway / Fly.io / any Docker host
```
docker build -t agroguide .
docker run -d -p 80:8085 -v agroguide-data:/data --env-file .env --name agroguide agroguide
```
Railway: New Project > Deploy from GitHub (Dockerfile detected) > add a Volume mounted at `/data` > set variables > Generate Domain.

## Option C – Own VPS (Ubuntu) with free HTTPS
```
sudo apt install -y nodejs npm nginx certbot python3-certbot-nginx
git clone <repo> /opt/agroguide && cd /opt/agroguide && npm ci --omit=dev && cp .env.example .env && nano .env
sudo npm i -g pm2 && pm2 start server/index.js --name agroguide && pm2 save && pm2 startup
# nginx: proxy_pass http://127.0.0.1:8085;  then:
sudo certbot --nginx -d yourdomain.com
```

## Required environment variables
`JWT_SECRET` (long random), `ADMIN_EMAIL` (default Admin@gmail.com), `ADMIN_PASSWORD` (default Admin@123 – **change after first login in production**), `EXPERT_PASSWORD`, `ANTHROPIC_API_KEY`, `WHATSAPP_COMMUNITY_URL`, `EXPERT_PHONE`, `DATA_DIR` (persistent folder).

## Admin login
Email `Admin@gmail.com`, password `Admin@123` -> opens the Admin Panel (farmers, learning regularity, expert requests with mobile numbers, skill gaps; CSV export).
Admin is created automatically on first start. To change the password later, set `ADMIN_PASSWORD` and delete the admin user from `storage/db.json`, then restart.
