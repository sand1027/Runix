# Runix Production Deployment Checklist

## ✅ Completed
- [x] Renamed project from Resonix to Runix
- [x] Created AWS deployment guide
- [x] Fixed ATS scoring algorithm

## 🔄 To Complete

### 1. Branding Updates (15 mins)
```bash
# Update all occurrences of "Resonix" to "Runix"
cd /Users/sandeepv/Desktop/Runix
find . -type f -name "*.tsx" -o -name "*.ts" -o -name "*.js" -o -name "*.json" | xargs sed -i '' 's/Resonix/Runix/g'
find . -type f -name "*.tsx" -o -name "*.ts" -o -name "*.js" -o -name "*.json" | xargs sed -i '' 's/resonix/runix/g'
```

### 2. Environment Configuration (10 mins)
Create production `.env` files:

**runix-backend/.env.production**
```env
NODE_ENV=production
PORT=3001
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/runix
JWT_SECRET=generate_secure_random_string_here
OPENAI_API_KEY=your_openai_api_key
FRONTEND_URL=https://runix.space
PYTHON_AI_SERVICE_URL=http://localhost:8080
```

**runix/.env.production**
```env
NEXT_PUBLIC_API_URL=https://api.runix.space
```

### 3. Package.json Updates (5 mins)
Update `name` field in all package.json files to "runix"

### 4. UI Improvements (30 mins)
- [ ] Update logo/branding in Navbar
- [ ] Improve landing page hero section
- [ ] Add loading states
- [ ] Add error boundaries
- [ ] Improve mobile responsiveness
- [ ] Add animations/transitions

### 5. Chrome Extension (20 mins)
- [ ] Update manifest.json with Runix branding
- [ ] Create extension icons (16x16, 48x48, 128x128)
- [ ] Add download button on website
- [ ] Package extension as .crx or .zip

### 6. Security Hardening (20 mins)
- [ ] Add rate limiting
- [ ] Add input validation
- [ ] Sanitize user inputs
- [ ] Add CSRF protection
- [ ] Setup API key authentication
- [ ] Add request logging

### 7. Performance Optimization (15 mins)
- [ ] Add Redis caching
- [ ] Optimize database queries
- [ ] Add CDN for static assets
- [ ] Enable gzip compression
- [ ] Lazy load components

### 8. Monitoring & Analytics (15 mins)
- [ ] Setup Sentry for error tracking
- [ ] Add Google Analytics
- [ ] Setup CloudWatch alarms
- [ ] Add health check endpoints
- [ ] Setup uptime monitoring

### 9. Documentation (10 mins)
- [ ] Update README.md
- [ ] Add API documentation
- [ ] Create user guide
- [ ] Add troubleshooting guide

### 10. Testing (20 mins)
- [ ] Test all API endpoints
- [ ] Test Chrome extension
- [ ] Test resume upload/parsing
- [ ] Test PDF generation
- [ ] Cross-browser testing

## Quick Start Commands

### Local Development
```bash
# Backend
cd runix-backend
npm install
npm run dev

# Python AI Service
cd runix-backend/python-ai-service
pip install -r requirements.txt
python main.py

# Frontend
cd runix
npm install
npm run dev
```

### Production Deployment
```bash
# 1. Deploy to EC2 (follow DEPLOYMENT.md)
# 2. Deploy frontend to Vercel
cd runix
vercel --prod

# 3. Configure DNS
# Add A records for api.runix.space and ai.runix.space

# 4. Setup SSL
sudo certbot --nginx -d api.runix.space -d ai.runix.space
```

## Domain Configuration

### DNS Records (GoDaddy/Namecheap/Route53)
```
Type    Name              Value                TTL
A       @                 <VERCEL_IP>          600
A       api               <EC2_IP>             600
A       ai                <EC2_IP>             600
CNAME   www               runix.space          600
```

### Vercel Custom Domain
1. Go to Vercel Dashboard → Your Project → Settings → Domains
2. Add: `runix.space` and `www.runix.space`
3. Follow DNS configuration instructions

## Post-Deployment Verification

```bash
# Test API
curl https://api.runix.space/health

# Test AI Service
curl https://ai.runix.space/health

# Test Frontend
curl https://runix.space

# Test SSL
curl -I https://api.runix.space | grep -i ssl
```

## Rollback Plan

If deployment fails:
```bash
# Rollback backend
pm2 restart runix-backend --update-env

# Rollback frontend
vercel rollback

# Check logs
pm2 logs runix-backend --lines 100
```

## Support & Maintenance

### Daily Tasks
- Check PM2 status: `pm2 status`
- Check logs: `pm2 logs`
- Monitor disk space: `df -h`

### Weekly Tasks
- Review error logs
- Check MongoDB performance
- Update dependencies
- Backup database

### Monthly Tasks
- Security updates
- Performance review
- Cost optimization
- Feature planning

## Estimated Timeline
- Branding updates: 30 mins
- AWS setup: 2 hours
- Testing: 1 hour
- DNS propagation: 24-48 hours
- **Total: ~4 hours + DNS wait time**

## Next Steps
1. Complete branding updates
2. Setup AWS EC2 instance
3. Deploy backend services
4. Configure DNS
5. Deploy frontend to Vercel
6. Test everything
7. Go live! 🚀
