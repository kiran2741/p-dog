# Pedagogies - Production Deployment Guide

This guide provides step-by-step instructions for deploying the Pedagogies platform to a production environment.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Architecture Overview](#architecture-overview)
3. [Environment Setup](#environment-setup)
4. [Database Configuration](#database-configuration)
5. [Backend Deployment](#backend-deployment)
6. [Frontend Deployment](#frontend-deployment)
7. [Domain & SSL Configuration](#domain--ssl-configuration)
8. [Environment Variables](#environment-variables)
9. [Deployment Options](#deployment-options)
10. [Monitoring & Logging](#monitoring--logging)
11. [Security Checklist](#security-checklist)
12. [Scaling Considerations](#scaling-considerations)
13. [Backup & Recovery](#backup--recovery)
14. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before deploying to production, ensure you have:

- [ ] Node.js v18+ installed on server
- [ ] MongoDB Atlas account or self-hosted MongoDB v6+
- [ ] Domain name configured
- [ ] SSL certificate (Let's Encrypt recommended)
- [ ] Cloud provider account (AWS, GCP, Azure, DigitalOcean, or Vercel/Render)
- [ ] Git repository access

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        PRODUCTION                           │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐   │
│  │   CDN       │────▶│  Frontend   │     │  Backend    │   │
│  │ (CloudFlare)│     │  (Vercel/   │────▶│  (Render/   │   │
│  └─────────────┘     │   Netlify)  │     │   Railway)  │   │
│                      └─────────────┘     └──────┬──────┘   │
│                                                  │          │
│                      ┌─────────────┐     ┌──────▼──────┐   │
│                      │  File       │     │  MongoDB    │   │
│                      │  Storage    │     │  Atlas      │   │
│                      │  (S3/Cloud) │     └─────────────┘   │
│                      └─────────────┘                        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Environment Setup

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/pedagogies.git
cd pedagogies
```

### 2. Install Dependencies

```bash
# Frontend
npm install

# Backend
cd server
npm install
```

### 3. Build for Production

```bash
# Frontend build
npm run build

# This creates a 'dist' folder with optimized production files
```

---

## Database Configuration

### MongoDB Atlas Setup (Recommended for Production)

1. **Create MongoDB Atlas Account**
   - Visit [mongodb.com/atlas](https://www.mongodb.com/atlas)
   - Create a free or paid cluster

2. **Configure Network Access**
   - Go to Network Access → Add IP Address
   - For development: Add your IP
   - For production: Add your server's IP or use `0.0.0.0/0` with authentication

3. **Create Database User**
   - Go to Database Access → Add New Database User
   - Use a strong password
   - Grant `readWriteAnyDatabase` role

4. **Get Connection String**
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/pedagogies?retryWrites=true&w=majority
   ```

### Database Indexes (Performance Optimization)

```javascript
// Run these in MongoDB shell or Atlas
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ role: 1 });
db.lessons.createIndex({ coachId: 1, scheduledDate: 1 });
db.lessons.createIndex({ studentId: 1 });
db.assessments.createIndex({ userId: 1, createdAt: -1 });
```

---

## Backend Deployment

### Option A: Deploy to Render (Recommended)

1. **Create Render Account**
   - Visit [render.com](https://render.com)
   - Connect your GitHub repository

2. **Create New Web Service**

   ```yaml
   Name: pedagogies-api
   Environment: Node
   Build Command: cd server && npm install
   Start Command: cd server && node index.js
   ```

3. **Add Environment Variables** (see [Environment Variables](#environment-variables))

4. **Deploy**
   - Render automatically deploys on git push

### Option B: Deploy to Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
cd server
railway init
railway up
```

### Option C: Deploy to AWS EC2

1. **Launch EC2 Instance**
   - Ubuntu 22.04 LTS
   - t3.small or larger
   - Configure security groups (ports 22, 80, 443)

2. **Server Setup**

   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y

   # Install Node.js
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt install -y nodejs

   # Install PM2 (Process Manager)
   sudo npm install -g pm2

   # Clone and setup
   git clone https://github.com/your-org/pedagogies.git
   cd pedagogies/server
   npm install

   # Start with PM2
   pm2 start index.js --name pedagogies-api
   pm2 save
   pm2 startup
   ```

3. **Setup Nginx Reverse Proxy**

   ```bash
   sudo apt install nginx -y
   ```

   Create `/etc/nginx/sites-available/pedagogies`:

   ```nginx
   server {
       listen 80;
       server_name api.pedagogies.com;

       location / {
           proxy_pass http://localhost:5001;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

   ```bash
   sudo ln -s /etc/nginx/sites-available/pedagogies /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

---

## Frontend Deployment

### Option A: Deploy to Vercel (Recommended)

1. **Install Vercel CLI**

   ```bash
   npm install -g vercel
   ```

2. **Deploy**

   ```bash
   # From project root
   vercel

   # For production
   vercel --prod
   ```

3. **Configure vercel.json**
   ```json
   {
     "rewrites": [{ "source": "/(.*)", "destination": "/" }],
     "env": {
       "VITE_API_URL": "https://api.pedagogies.com"
     }
   }
   ```

### Option B: Deploy to Netlify

1. **Create netlify.toml**

   ```toml
   [build]
     command = "npm run build"
     publish = "dist"

   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200
   ```

2. **Deploy**
   ```bash
   npm install -g netlify-cli
   netlify deploy --prod
   ```

### Option C: Deploy to AWS S3 + CloudFront

```bash
# Build
npm run build

# Upload to S3
aws s3 sync dist/ s3://pedagogies-frontend --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id XXXX --paths "/*"
```

---

## Domain & SSL Configuration

### DNS Configuration

| Record Type | Name | Value              |
| ----------- | ---- | ------------------ |
| A           | @    | Your server IP     |
| A           | api  | Your API server IP |
| CNAME       | www  | pedagogies.com     |

### SSL with Let's Encrypt (Certbot)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obtain certificate
sudo certbot --nginx -d pedagogies.com -d www.pedagogies.com -d api.pedagogies.com

# Auto-renewal (already configured by default)
sudo certbot renew --dry-run
```

---

## Environment Variables

### Backend (.env)

```env
# Server
NODE_ENV=production
PORT=5001

# Database
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/pedagogies

# Authentication
JWT_SECRET=your-super-secure-jwt-secret-min-32-chars
JWT_EXPIRES_IN=7d

# Frontend URL (for CORS)
CLIENT_URL=https://pedagogies.com

# Email Service (optional)
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-api-key
EMAIL_FROM=noreply@pedagogies.com

# File Storage (optional)
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_BUCKET_NAME=pedagogies-uploads
AWS_REGION=us-east-1

# AI Services (optional)
OPENAI_API_KEY=sk-your-openai-key
```

### Frontend (.env.production)

```env
VITE_API_URL=https://api.pedagogies.com
VITE_APP_NAME=Pedagogies
```

---

## Deployment Options

### Quick Comparison

| Platform            | Best For          | Cost        | Ease       |
| ------------------- | ----------------- | ----------- | ---------- |
| **Vercel + Render** | Startups, MVPs    | Free-$25/mo | ⭐⭐⭐⭐⭐ |
| **Railway**         | Full-stack        | $5-20/mo    | ⭐⭐⭐⭐   |
| **DigitalOcean**    | Control & scaling | $12-50/mo   | ⭐⭐⭐     |
| **AWS**             | Enterprise        | $50+/mo     | ⭐⭐       |

### Recommended Stack for MVP/Startup

```
Frontend: Vercel (Free tier)
Backend: Render (Free tier with limitations, $7/mo for starter)
Database: MongoDB Atlas (Free tier, 512MB)
CDN: Cloudflare (Free tier)
```

**Estimated Cost: $0-25/month**

### Recommended Stack for Production

```
Frontend: Vercel Pro ($20/mo)
Backend: Render Pro ($25/mo)
Database: MongoDB Atlas M10 ($60/mo)
CDN: Cloudflare Pro ($20/mo)
File Storage: AWS S3 (~$5/mo)
```

**Estimated Cost: $100-150/month**

---

## Monitoring & Logging

### Application Monitoring

1. **Install PM2 Monitoring** (Self-hosted)

   ```bash
   pm2 install pm2-logrotate
   pm2 set pm2-logrotate:max_size 10M
   pm2 set pm2-logrotate:retain 7
   ```

2. **Use Render/Railway Built-in Logs**
   - Both platforms provide log streaming

3. **External Monitoring (Recommended)**
   - [UptimeRobot](https://uptimerobot.com) - Free uptime monitoring
   - [Sentry](https://sentry.io) - Error tracking
   - [LogDNA/Mezmo](https://www.mezmo.com) - Log aggregation

### Health Check Endpoint

Add to your backend:

```javascript
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});
```

---

## Security Checklist

### Pre-Deployment

- [ ] **Environment Variables**: Never commit `.env` files
- [ ] **JWT Secret**: Use strong, unique secret (32+ characters)
- [ ] **CORS**: Restrict to your domain only
- [ ] **Rate Limiting**: Implement API rate limiting
- [ ] **Input Validation**: Sanitize all user inputs
- [ ] **SQL/NoSQL Injection**: Use parameterized queries
- [ ] **XSS Protection**: Sanitize HTML outputs
- [ ] **HTTPS Only**: Redirect all HTTP to HTTPS

### Add Security Middleware

```javascript
// server/index.js
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const mongoSanitize = require("express-mongo-sanitize");

// Security headers
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use("/api/", limiter);

// Prevent NoSQL injection
app.use(mongoSanitize());

// CORS configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);
```

### Install Security Packages

```bash
cd server
npm install helmet express-rate-limit express-mongo-sanitize
```

---

## Scaling Considerations

### Horizontal Scaling

1. **Load Balancer**: Use Nginx, AWS ALB, or Cloudflare
2. **Multiple Instances**: Run 2+ backend instances
3. **Session Management**: Use Redis for session storage
4. **Database**: MongoDB replica sets

### Vertical Scaling

| Users    | Server Spec     | Database        |
| -------- | --------------- | --------------- |
| 0-1K     | 1 vCPU, 1GB RAM | Atlas M0 (Free) |
| 1K-10K   | 2 vCPU, 4GB RAM | Atlas M10       |
| 10K-100K | 4 vCPU, 8GB RAM | Atlas M30       |
| 100K+    | Auto-scaling    | Atlas M50+      |

### Caching Strategy

```javascript
// Add Redis caching for frequently accessed data
const Redis = require("ioredis");
const redis = new Redis(process.env.REDIS_URL);

// Cache coaches list for 5 minutes
app.get("/api/coaches", async (req, res) => {
  const cached = await redis.get("coaches:all");
  if (cached) return res.json(JSON.parse(cached));

  const coaches = await Coach.find({ status: "active" });
  await redis.setex("coaches:all", 300, JSON.stringify(coaches));
  res.json(coaches);
});
```

---

## Backup & Recovery

### MongoDB Atlas Automated Backups

1. Enable continuous backup in Atlas
2. Set retention period (7-30 days recommended)
3. Test restore procedure quarterly

### Manual Backup Script

```bash
#!/bin/bash
# backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/mongodb"

mongodump --uri="$MONGODB_URI" --out="$BACKUP_DIR/$DATE"
tar -czf "$BACKUP_DIR/$DATE.tar.gz" "$BACKUP_DIR/$DATE"
rm -rf "$BACKUP_DIR/$DATE"

# Upload to S3 (optional)
aws s3 cp "$BACKUP_DIR/$DATE.tar.gz" s3://pedagogies-backups/

# Keep only last 7 days locally
find $BACKUP_DIR -type f -mtime +7 -delete
```

### Restore Procedure

```bash
mongorestore --uri="$MONGODB_URI" --drop /path/to/backup/
```

---

## Troubleshooting

### Common Issues

| Issue                        | Solution                                         |
| ---------------------------- | ------------------------------------------------ |
| **CORS errors**              | Check `CLIENT_URL` env variable matches frontend |
| **MongoDB connection fails** | Verify IP whitelist in Atlas                     |
| **Build fails on Vercel**    | Check Node version in package.json               |
| **API returns 502**          | Check PM2 logs: `pm2 logs`                       |
| **SSL certificate errors**   | Run `certbot renew`                              |

### Debug Commands

```bash
# Check PM2 status
pm2 status
pm2 logs pedagogies-api --lines 100

# Check Nginx
sudo nginx -t
sudo tail -f /var/log/nginx/error.log

# Check ports
sudo lsof -i :5001
sudo netstat -tulpn | grep LISTEN

# Test MongoDB connection
mongosh "$MONGODB_URI" --eval "db.adminCommand('ping')"
```

### Health Check Script

```bash
#!/bin/bash
# health-check.sh

API_URL="https://api.pedagogies.com/health"
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" $API_URL)

if [ $RESPONSE -eq 200 ]; then
  echo "✅ API is healthy"
else
  echo "❌ API returned $RESPONSE"
  # Send alert (Slack, email, etc.)
fi
```

---

## Quick Start Deployment (Vercel + Render)

### 1. Deploy Backend to Render (5 minutes)

1. Go to [render.com](https://render.com)
2. Click "New" → "Web Service"
3. Connect GitHub repository
4. Configure:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `node index.js`
5. Add environment variables
6. Deploy

### 2. Deploy Frontend to Vercel (3 minutes)

1. Go to [vercel.com](https://vercel.com)
2. Import GitHub repository
3. Configure:
   - **Framework**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Add environment variable: `VITE_API_URL`
5. Deploy

### 3. Configure Custom Domain (10 minutes)

1. Add domain in Vercel/Render dashboards
2. Update DNS records at your registrar
3. SSL is automatically provisioned

---

## Post-Deployment Checklist

- [ ] Test all user flows (registration, login, booking)
- [ ] Verify email notifications work
- [ ] Check mobile responsiveness
- [ ] Test API endpoints with Postman
- [ ] Set up monitoring alerts
- [ ] Document deployment process for team
- [ ] Create rollback procedure
- [ ] Schedule regular backups

---

## Support

For deployment assistance:

- 📧 Email: support@pedagogies.com
- 📖 Documentation: https://docs.pedagogies.com
- 🐛 Issues: https://github.com/your-org/pedagogies/issues

---

_Last Updated: February 2026_
