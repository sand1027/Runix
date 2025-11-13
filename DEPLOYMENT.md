# Runix - AWS Deployment Guide

## Prerequisites
- AWS Account
- Domain: runix.space
- AWS CLI installed
- Node.js 18+ and Python 3.9+

## Architecture
```
runix.space (Frontend - Vercel/Netlify)
├── api.runix.space (Node.js Backend - EC2/ECS)
└── ai.runix.space (Python AI Service - EC2/Lambda)
```

## Step 1: Setup EC2 Instance

### Launch EC2 Instance
```bash
# Amazon Linux 2 or Ubuntu 22.04
# Instance Type: t3.medium (2 vCPU, 4GB RAM)
# Security Group: Allow ports 22, 80, 443, 3001, 8080
```

### Connect to EC2
```bash
ssh -i your-key.pem ec2-user@your-ec2-ip
```

### Install Dependencies
```bash
# Update system
sudo yum update -y  # Amazon Linux
# OR
sudo apt update && sudo apt upgrade -y  # Ubuntu

# Install Node.js 18
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# Install Python 3.9+
sudo yum install -y python3 python3-pip

# Install PM2 for process management
sudo npm install -g pm2

# Install Nginx
sudo yum install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

## Step 2: Deploy Backend Services

### Clone Repository
```bash
cd /home/ec2-user
git clone https://github.com/yourusername/runix.git
cd runix
```

### Setup Node.js Backend
```bash
cd runix-backend

# Install dependencies
npm install

# Create production .env
cat > .env << EOF
NODE_ENV=production
PORT=3001
MONGODB_URI=your_mongodb_atlas_uri
JWT_SECRET=your_secure_jwt_secret
OPENAI_API_KEY=your_openai_key
FRONTEND_URL=https://runix.space
PYTHON_AI_SERVICE_URL=http://localhost:8080
EOF

# Start with PM2
pm2 start src/index.js --name runix-backend
pm2 save
pm2 startup
```

### Setup Python AI Service
```bash
cd /home/ec2-user/runix/runix-backend/python-ai-service

# Install dependencies
pip3 install -r requirements.txt

# Create requirements.txt if not exists
cat > requirements.txt << EOF
fastapi==0.104.1
uvicorn==0.24.0
PyPDF2==3.0.1
python-multipart==0.0.6
EOF

# Start with PM2
pm2 start "python3 main.py" --name runix-ai-service
pm2 save
```

## Step 3: Configure Nginx Reverse Proxy

```bash
sudo nano /etc/nginx/conf.d/runix.conf
```

Add this configuration:
```nginx
# API Backend
server {
    listen 80;
    server_name api.runix.space;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# AI Service
server {
    listen 80;
    server_name ai.runix.space;

    location / {
        proxy_pass http://localhost:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Test and reload Nginx
sudo nginx -t
sudo systemctl reload nginx
```

## Step 4: Setup SSL with Let's Encrypt

```bash
# Install Certbot
sudo yum install -y certbot python3-certbot-nginx

# Get SSL certificates
sudo certbot --nginx -d api.runix.space -d ai.runix.space

# Auto-renewal
sudo certbot renew --dry-run
```

## Step 5: Configure DNS (Route 53 or Domain Provider)

### Add DNS Records:
```
Type    Name              Value
A       api.runix.space   <EC2-IP-ADDRESS>
A       ai.runix.space    <EC2-IP-ADDRESS>
A       runix.space       <VERCEL-IP> (from frontend deployment)
CNAME   www.runix.space   runix.space
```

## Step 6: Deploy Frontend (Vercel)

### Install Vercel CLI
```bash
npm install -g vercel
```

### Deploy
```bash
cd /Users/sandeepv/Desktop/Runix/runix
vercel login
vercel --prod
```

### Configure Environment Variables in Vercel:
```
NEXT_PUBLIC_API_URL=https://api.runix.space
```

### Add Custom Domain in Vercel:
- Go to Project Settings → Domains
- Add: runix.space and www.runix.space

## Step 7: MongoDB Atlas Setup

1. Go to https://cloud.mongodb.com
2. Create a new cluster (Free tier M0)
3. Add IP whitelist: 0.0.0.0/0 (or your EC2 IP)
4. Create database user
5. Get connection string and add to backend .env

## Step 8: Monitoring & Logs

```bash
# View logs
pm2 logs runix-backend
pm2 logs runix-ai-service

# Monitor processes
pm2 monit

# Check status
pm2 status
```

## Step 9: Security Checklist

- [ ] Enable AWS Security Groups (only necessary ports)
- [ ] Setup AWS IAM roles with least privilege
- [ ] Enable CloudWatch for monitoring
- [ ] Setup automated backups for MongoDB
- [ ] Enable rate limiting in backend
- [ ] Add API key authentication
- [ ] Setup AWS WAF for DDoS protection
- [ ] Enable HTTPS only
- [ ] Rotate secrets regularly

## Cost Estimation (Monthly)

- EC2 t3.medium: ~$30
- MongoDB Atlas M0: Free
- Route 53: ~$1
- SSL Certificate: Free (Let's Encrypt)
- Vercel: Free (Hobby plan)
- **Total: ~$31/month**

## Scaling Options

### Option 1: AWS ECS (Containerized)
- Use Docker containers
- Auto-scaling based on load
- Cost: ~$50-100/month

### Option 2: AWS Lambda (Serverless)
- Python AI service on Lambda
- Node.js on Lambda + API Gateway
- Cost: Pay per request (~$10-30/month)

### Option 3: AWS Elastic Beanstalk
- Managed platform
- Easy deployment
- Cost: ~$40-80/month

## Backup & Disaster Recovery

```bash
# Backup MongoDB
mongodump --uri="your_mongodb_uri" --out=/backup/$(date +%Y%m%d)

# Backup code
git push origin main

# Backup PM2 config
pm2 save
```

## Troubleshooting

### Backend not starting
```bash
pm2 logs runix-backend --lines 100
```

### Python service errors
```bash
pm2 logs runix-ai-service --lines 100
```

### Nginx errors
```bash
sudo tail -f /var/log/nginx/error.log
```

### Check ports
```bash
sudo netstat -tulpn | grep LISTEN
```

## Support

For issues, contact: support@runix.space
