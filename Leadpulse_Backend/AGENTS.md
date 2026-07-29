# LeadPulse Backend - Agent Context

## Project Overview

LeadPulse Backend is an enterprise-grade lead generation backend system designed specifically for the e-commerce sector. Built with the NestJS framework, it integrates intelligent scraping, real-time communication, AI-powered discovery systems, and multi-platform data extraction capabilities.

### Core Technology Stack

- **Framework**: NestJS (TypeScript)
- **Database**: PostgreSQL (Prisma ORM)
- **Queue**: BullMQ (Redis)
- **Real-time Communication**: Socket.IO
- **Scraping**: Playwright, Puppeteer (stealth mode)
- **AI**: OpenAI API
- **Authentication**: JWT (Passport)
- **Email**: Resend

### Supported Platforms

- **TikTok**: Extracts name, bio, website link, and email
- **Instagram**: Extracts name, bio, website link, and email
- **Shopify**: Scrapes homepage, about pages, contact pages, and extracts all emails

### Core Feature Modules

1. **Authentication Module** (`auth/`): User registration, login, JWT authentication
2. **Scraping Module** (`scraping/`): Multi-platform data scraping with real-time progress updates
3. **Discovery Module** (`discovery/`): AI-powered intelligent lead discovery
4. **Quota Module** (`quota/`): Usage quota management and limits
5. **Analytics Module** (`analytics/`): Data statistics and analysis
6. **Campaign Module** (`campaign/`): Campaign management
7. **Email Module** (`email/`): Email sending functionality

## Build and Run

### Environment Requirements

- Node.js (recommended 18+)
- PostgreSQL 16
- Redis 7
- Docker (optional)

### Initial Setup Steps

```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install chromium

# Setup environment variables
cp .env.example .env
# Edit .env file and fill in necessary configurations

# Start infrastructure (PostgreSQL and Redis)
docker-compose up -d postgres redis

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# (Optional) Seed test data
psql -U leadpulse -d leadpulse_db < seed.sql
```

### Development Mode

```bash
# Start development server (API + Worker running in parallel)
npm run dev
```

This command will start in parallel:
- API server (port 3001)
- Worker process (handles background tasks)

### Production Mode

```bash
# Build project
npm run build

# Start production server
npm start
```

### Docker Deployment

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f app
```

### Database Operations

```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Open Prisma Studio (database GUI)
npm run prisma:studio
```

## Development Conventions

### Code Structure

```
src/
├── config/          # Configuration files (database, environment variables, Redis, etc.)
├── modules/         # Feature modules (each module includes controller, service, repository)
├── providers/       # Providers (scrapers, proxies, OpenAI, email, etc.)
├── jobs/            # Background task processors (BullMQ processors)
├── utils/           # Utility functions (logging, etc.)
├── main.ts          # Application entry point
└── app.module.ts    # Root module
```

### Path Aliases

The following path aliases are configured in `tsconfig.json`:

- `@/*` → `src/*`
- `@config/*` → `src/config/*`
- `@modules/*` → `src/modules/*`
- `@providers/*` → `src/providers/*`
- `@utils/*` → `src/utils/*`

### Coding Standards

- **Language**: TypeScript
- **Validation**: Use `class-validator` and `class-transformer`
- **Database**: Use Prisma ORM
- **Dependency Injection**: Follow NestJS dependency injection patterns
- **Global Pipes**: `ValidationPipe` is enabled for automatic DTO validation

### Module Development Pattern

Each module should follow this structure:

```
modules/example/
├── dto/              # Data Transfer Objects
├── guards/           # Route guards
├── interfaces/       # TypeScript interfaces
├── example.controller.ts  # Controller
├── example.service.ts     # Service layer
├── example.repository.ts  # Data access layer
└── example.module.ts      # Module definition
```

### Database Model Conventions

- Use Prisma Schema to define data models
- All models have `createdAt` and `updatedAt` fields
- Use `@@map` to specify table names (snake_case)
- Use `@default(cuid())` to generate IDs
- Add indexes when necessary to improve query performance

### API Design Standards

- **API Prefix**: `/api/v1`
- **Response Format**: Consistent JSON format
- **Error Handling**: Use NestJS built-in exception filters
- **Authentication**: Use `@UseGuards(JwtAuthGuard)` to protect routes
- **Quota Check**: Use `@UseGuards(QuotaGuard)` to limit usage

### Background Tasks

- Use BullMQ to process background tasks
- Task processors are located in `src/jobs/` directory
- Supports concurrency control and task prioritization
- Real-time progress updates via WebSocket

### Configuration Management

- All configurations are centralized in `src/config/`
- Environment variables are loaded via `@nestjs/config`
- Use `.env` file to store sensitive information (do not commit to version control)

### Testing

- Project includes multiple test files (`test-*.js`, `test-*.ts`)
- Test files are located in the project root directory
- Run test scripts directly with Node.js

## Important Configuration Files

### `.env`

Key environment variables:

```
# Application
NODE_ENV=development
PORT=3001
API_PREFIX=/api/v1

# Database
DATABASE_URL=postgresql://leadpulse:password@localhost:5432/leadpulse_db

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# OpenAI
OPENAI_API_KEY=sk-your-key-here

# Proxies (comma-separated)
PROXY_LIST=http://user:pass@proxy1.com:8080,http://user:pass@proxy2.com:8080

# JWT
JWT_SECRET=your-super-secret-key-change-in-production
JWT_EXPIRES_IN=7d
```

### `package.json` Scripts

- `npm run build` - Compile TypeScript
- `npm run start` - Start production server
- `npm run dev` - Start development server (API + Worker)
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:studio` - Open Prisma Studio

## Core Features

### Intelligent Discovery System

The discovery module provides AI-powered lead discovery with support for:

- **Flexible Input**: Brand names, domains, social accounts, niches, hashtags, etc.
- **Multiple Discovery Strategies**: Direct URL access, domain lookup, name search, Google search
- **Bulk Mode**: Supports bulk discovery and scraping (via BullMQ queue)
- **AI Analysis**: Automatic query analysis, suggestion generation, niche identification

For detailed documentation, see `DISCOVERY_SYSTEM.md`

### Anti-Detection Features

The scraping module includes multiple anti-detection measures:

- Playwright stealth mode
- Random user agents
- Residential proxy rotation
- Random request delays
- Browser fingerprint randomization
- Navigator.webdriver override
- Realistic viewport sizes

### Quota System

- Each workspace has independent usage quotas
- Supports multiple plans (FREE, PRO, ENTERPRISE)
- Quota types: scrape count, email send count
- Use `@UseGuards(QuotaGuard)` to automatically check quotas

### Real-time Communication

- Use Socket.IO for real-time progress updates
- Clients can subscribe to specific job IDs to receive updates
- Supported events:
  - `job_progress` - Task progress update
  - `job_completed` - Task completion
  - `job_failed` - Task failure

## Troubleshooting

### Playwright Not Working

```bash
npx playwright install chromium --with-deps
```

### Rate Limited

- Add more proxies to `PROXY_LIST`
- Reduce processor concurrency (in `src/jobs/scraping.processor.ts`)
- Increase delays between requests

### No Emails Found

- Check if the target has an email in bio or website
- Try different targets
- Verify that proxies are working correctly

### Database Connection Issues

```bash
# Check if PostgreSQL is running
docker-compose ps postgres

# Check connection string
psql -U leadpulse -d leadpulse_db -h localhost
```

### Redis Connection Issues

```bash
# Check if Redis is running
docker-compose ps redis

# Test connection
redis-cli ping
```

## Production Deployment Recommendations

### Railway / Render

1. Push to GitHub
2. Connect repository
3. Add environment variables
4. Deploy!

### Horizontal Scaling

- Deploy multiple Worker instances
- Increase Redis/PostgreSQL resources
- BullMQ automatically handles distributed task processing

### Security Considerations

- Change default JWT_SECRET
- Use strong passwords to protect the database
- Enable HTTPS (production environment)
- Configure appropriate CORS policies
- Regularly update dependencies

## Related Documentation

- `README.md` - Project quick start guide
- `DISCOVERY_SYSTEM.md` - Intelligent discovery system detailed documentation
- `API_TESTING_GUIDE.md` - API testing guide
- `AUTH_API_GUIDE.md` - Authentication API documentation
- `DEBUGGING_GUIDE.md` - Debugging guide
- `SHOPIFY_SCRAPING_GUIDE.md` - Shopify scraping guide
- `DEPENDENCY_INJECTION_GUIDE.md` - Dependency injection guide

## Contact

For questions or suggestions, please refer to the relevant documentation or contact the development team.