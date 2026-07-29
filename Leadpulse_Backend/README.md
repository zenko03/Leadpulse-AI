# 🚀 LeadPulse Backend - Production Ready

## Quick Start

```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install chromium

# Setup environment
cp .env.example .env
# Edit .env with your credentials

# Start infrastructure
docker-compose up -d postgres redis

# Run migrations
npm run prisma:generate
npm run prisma:migrate

# Start development server
npm run dev
```

## 🎯 API Usage

### Create Scraping Job

```bash
POST http://localhost:3001/api/v1/scraping/jobs
Content-Type: application/json

{
  "workspaceId": "workspace-123",
  "targets": [
    { "input": "@username", "platform": "tiktok" },
    { "input": "@brand", "platform": "instagram" },
    { "input": "https://store.myshopify.com", "platform": "shopify" }
  ]
}
```

Response:
```json
{
  "jobId": "job-abc123",
  "status": "PENDING",
  "totalTargets": 3,
  "message": "Scraping job created successfully"
}
```

### WebSocket Real-Time Updates

```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3001');

socket.emit('subscribe_job', { jobId: 'job-abc123' });

socket.on('job_progress', (data) => {
  console.log(`Progress: ${data.progress}%`);
  console.log(`Found: ${data.foundLeads} leads`);
  console.log(`Message: ${data.message}`);
});

socket.on('job_completed', (data) => {
  console.log(`Completed! Found ${data.leadsFound} leads`);
});
```

### Get Job Status

```bash
GET http://localhost:3001/api/v1/scraping/jobs/job-abc123
```

### Get Job Results

```bash
GET http://localhost:3001/api/v1/scraping/jobs/job-abc123/results
```

### List All Jobs

```bash
GET http://localhost:3001/api/v1/scraping/jobs?workspaceId=workspace-123&limit=20
```

## 🛡️ Anti-Detection Features

- ✅ Playwright with stealth mode
- ✅ Random user agents (desktop only)
- ✅ Residential proxy rotation
- ✅ Random delays between requests
- ✅ Browser fingerprint randomization
- ✅ Navigator.webdriver override
- ✅ Realistic viewport sizes

## 📊 Supported Platforms

### TikTok
- Extracts: name, bio, website link
- Finds emails in bio and linked website

### Instagram
- Extracts: name, bio, website link
- Finds emails in bio and linked website

### Shopify Stores
- Scrapes: homepage, /pages/about, /pages/contact
- Extracts all emails from footer and contact pages

## 🔧 Configuration

### Proxies (Optional but Recommended)

Add to `.env`:
```
PROXY_LIST=http://user:pass@proxy1.com:8080,http://user:pass@proxy2.com:8080
```

### Concurrency

Edit `src/jobs/scraping.processor.ts`:
```typescript
@Process({ name: 'scrape', concurrency: 3 }) // Adjust this number
```

## 🚀 Production Deployment

### Railway / Render

1. Push to GitHub
2. Connect repository
3. Add environment variables
4. Deploy!

### Docker

```bash
docker-compose up -d
```

## 📈 Scaling

- **Horizontal**: Deploy multiple worker instances
- **Vertical**: Increase Redis/Postgres resources
- **Queue**: BullMQ handles distributed processing automatically

## 🐛 Troubleshooting

### Playwright not working?
```bash
npx playwright install chromium --with-deps
```

### Rate limited?
- Add more proxies to `PROXY_LIST`
- Reduce concurrency in processor
- Increase delays between requests

### No emails found?
- Check if target has email in bio/website
- Try different targets
- Verify proxy is working

---

**Ready to deploy and start charging users! 🎉**
