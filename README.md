# RKID - AI-Powered Interior Design Platform

**Modern, production-ready interior design cost estimation platform with comprehensive admin panel**

## 🏗️ Architecture

- **Frontend:** React 19 + TypeScript + Vite + TailwindCSS
- **Backend:** Express + TypeScript + MongoDB + Mongoose
- **AI:** FastAPI + Python + Google Gemini
- **Infrastructure:** Docker + Docker Compose
- **Microservices:** 10 services (9 Node.js + 1 Python)

---

## 📁 Project Structure

```
RKID/
├── ID-FE/                  # Frontend (React + TypeScript)
│   ├── src/
│   │   ├── customer/       # Customer-facing app (9-step wizard)
│   │   ├── admin/          # Admin panel (12 pages)
│   │   └── shared/         # Shared components, types, utils
│   └── package.json
│
├── ID-BE/                  # Backend (Microservices)
│   ├── api-gateway/        # Port 3000 - Main entry point
│   ├── services/
│   │   ├── auth-service/           # Port 3001 - Authentication
│   │   ├── user-service/           # Port 3002 - User profiles
│   │   ├── admin-service/          # Port 3003 - Admin CRUD + RBAC
│   │   ├── config-service/         # Port 3004 - Dynamic configs
│   │   ├── planner-service/        # Port 3005 - Design planner
│   │   ├── file-service/           # Port 3006 - S3 uploads
│   │   ├── booking-service/        # Port 3007 - Site visits
│   │   └── analytics-service/      # Port 3008 - Dashboard KPIs
│   ├── py-services/
│   │   └── ai-service/             # Port 8000 - Gemini AI
│   └── docker-compose.dev.yml
│
└── DISCOVERY/              # Documentation from Phase 1 & 2
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js:** 20+ (recommended: 20.19.0 or 22.12.0+)
- **npm/pnpm:** Latest version
- **Docker:** 24+ with Docker Compose
- **MongoDB:** 7+ (or use Docker)
- **Redis:** 7+ (or use Docker)
- **Python:** 3.11+ (for AI service)

### Installation

#### Option 1: Docker Compose (Recommended)

```bash
# Clone the repository
cd /path/to/RKID

# Copy environment template
cd ID-BE
cp .env.template .env
# Edit .env and add your API keys

# Start all services
docker-compose -f docker-compose.dev.yml up

# Frontend will be at: http://localhost:5173
# API Gateway will be at: http://localhost:3000
# MongoDB will be at: localhost:27017
# Redis will be at: localhost:6379
```

#### Option 2: Local Development (Manual)

**1. Start MongoDB and Redis:**

```bash
# MongoDB
docker run -d -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password \
  --name rkid-mongodb mongo:7

# Redis
docker run -d -p 6379:6379 --name rkid-redis redis:7-alpine
```

**2. Start Backend Services:**

```bash
cd ID-BE

# Install dependencies for all services
npm install  # Root workspace
cd api-gateway && npm install && cd ..
cd services/auth-service && npm install && cd ../..
cd services/config-service && npm install && cd ../..
# ... repeat for all services

# Start API Gateway
cd api-gateway
cp ../.env.template .env  # Edit with your values
npm run dev  # Port 3000

# Start Auth Service (in another terminal)
cd services/auth-service
npm run dev  # Port 3001

# Start Config Service
cd services/config-service
npm run dev  # Port 3004

# ... start other services similarly
```

**3. Start Frontend:**

```bash
cd ID-FE
npm install
npm run dev  # Port 5173
```

**4. Start Python AI Service:**

```bash
cd ID-BE/py-services/ai-service
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

---

## 🔑 Environment Variables

See `.env.template` for all required variables. Key ones:

```bash
# Required
MONGODB_URI=mongodb://admin:password@localhost:27017/rkid?authSource=admin
JWT_SECRET_CUSTOMER=change-this-in-production
JWT_SECRET_ADMIN=change-this-in-production

# Optional (services will use stubs if missing)
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
GEMINI_API_KEY=your_gemini_key
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
```

---

## 📦 Features

### Customer App (9-Step Wizard)
1. Phone Number Entry
2. OTP Verification
3. Personal Details
4. Floor Plan (Upload or Draw)
5. Design Planner (Select rooms, furniture, add-ons)
6. Review Selections
7. Package Selection (Base/Mid/Premium)
8. Quote Generation
9. Site Visit Booking

### Admin Panel (12 Pages)
1. **Dashboard** - KPIs, charts, quick stats
2. **Package Manager** - CRUD packages (Base/Mid/Premium)
3. **Room Manager** - CRUD rooms (bedrooms, kitchens, etc.)
4. **Content Editor** - CMS for hero text, testimonials, etc.
5. **Customer List** - View all customers
6. **Lead Management** - Assign leads, track status
7. **Analytics** - Conversion funnel, revenue charts
8. **System Settings** - OTP, pricing, AI, S3, business hours
9. **Admin Users** - RBAC user management
10. **Audit Logs** - Track all admin changes
11. **Reports** - Export CSV/Excel
12. **Profile** - Admin profile settings

### Admin Features
- **Dynamic Configuration:** No code deploy needed to change packages, rooms, pricing
- **RBAC:** 4 roles (Super Admin, Admin, Manager, Sales) with granular permissions
- **Audit Logging:** All admin actions logged with before/after changes
- **Lead Management:** Assign, track, communicate with customers
- **Analytics:** Real-time dashboard with conversion funnel, revenue charts
- **MFA:** Two-factor authentication for admins

---

## 🧪 Testing

```bash
# Unit tests (all services)
cd ID-BE
npm run test --workspaces

# Frontend tests
cd ID-FE
npm run test

# E2E tests (Playwright)
cd ID-FE
npx playwright test

# Test coverage
npm run test:coverage
```

---

## 📚 API Documentation

Once services are running, Swagger docs available at:

- Auth Service: http://localhost:3001/api-docs
- Config Service: http://localhost:3004/api-docs
- Admin Service: http://localhost:3003/api-docs
- Analytics Service: http://localhost:3008/api-docs
- AI Service: http://localhost:8000/docs

---

## 🔐 Default Admin Credentials

After seeding the database:

```
Email: admin@rkid.com
Password: Admin@123
Role: super_admin
```

**⚠️ Change this in production!**

---

## 📊 Database Schema

See `DISCOVERY/scan-report.md` for complete schema documentation.

Key collections:
- `users` - Customer data with embedded planner state
- `admins` - Admin users with embedded permissions
- `packages` - Pricing packages (configurable)
- `rooms` - Room types with furniture options (configurable)
- `content` - CMS content (configurable)
- `settings` - System settings (configurable)
- `leads` - Lead management
- `audit_logs` - Admin action tracking

---

## 🛠️ Tech Stack Details

### Frontend
- React 19.2 + TypeScript
- Vite 6.2 (build tool)
- TailwindCSS (styling)
- React Router (routing)
- Axios (HTTP client)
- Zod (validation)
- Lucide React (icons)
- Recharts (charts for admin)
- React Hook Form (forms)

### Backend
- Express 4.18 + TypeScript
- Mongoose 8 (MongoDB ODM)
- JWT (authentication)
- bcryptjs (password hashing)
- Twilio (SMS OTP)
- Winston (logging)
- Helmet (security)
- express-rate-limit (rate limiting)

### AI
- FastAPI (Python web framework)
- Google Gemini API (AI recommendations)
- Pydantic (validation)

---

## 📈 Performance Targets

- Lighthouse score: ≥90
- Bundle size: <500KB (gzipped)
- API response time (p95): <150ms
- Test coverage: ≥80%

---

## 🚢 Deployment

See `DISCOVERY/DEV-PLAN-MONGODB-EXPRESS.md` for detailed deployment guide.

Quick deploy with Docker:

```bash
# Build production images
docker-compose -f docker-compose.prod.yml build

# Start production stack
docker-compose -f docker-compose.prod.yml up -d

# Check logs
docker-compose logs -f
```

---

## 📖 Documentation

- **Development Plan:** `DISCOVERY/DEV-PLAN-MONGODB-EXPRESS.md`
- **Phase 1 & 2 Summary:** `PHASE-1-2-SUMMARY.md`
- **Architecture:** `DISCOVERY/flows/`
- **API Specs:** `DISCOVERY/scan-report.md`
- **Changes Log:** `DISCOVERY/changes.log`

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

Proprietary - All rights reserved

---

## 🙋 Support

For issues, questions, or contributions, please open an issue in the repository.

---

**Built with ❤️ using MongoDB + Express + React + TypeScript**
