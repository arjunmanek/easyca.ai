# easyca.ai 🎯

**The Complete Practice Management Suite for Chartered Accountants in India**

Built for the 4 lakh+ practising CAs in India who still manage their firms on WhatsApp and Excel. easyca.ai gives your firm a professional, centralized platform for client management, compliance tracking, billing, and more.

---

## 🚀 Quick Start (Under 5 Minutes)

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/)

### Launch

```bash
# 1. Clone the repo
git clone https://github.com/arjunmanek/easyca.ai.git
cd easyca.ai

# 2. Start all services
docker-compose up -d

# 3. Run database migrations and seed demo data
docker-compose exec backend npx prisma migrate deploy
docker-compose exec backend node src/seed.js

# 4. Access the app
# Frontend: http://localhost:3000
# Backend API: http://localhost:5000
# API Health: http://localhost:5000/health
```

### Demo Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin CA | admin@firm1.com | Demo@123456 |
| Staff | staff@firm1.com | Demo@123456 |
| Client | client@firm1.com | Demo@123456 |

---

## ✅ Features

### 1. 📊 CA Dashboard
- Real-time practice overview (clients, tasks, deadlines, revenue)
- Quick stats with color-coded indicators
- Active tasks and upcoming deadlines at a glance
- Team workload visualization

### 2. 👥 Client Management
- Add/edit/delete clients with PAN, GSTIN, email, phone
- Service type tracking (GST, ITR, TDS, Audit, ROC, Compliance)
- Client history and internal notes
- Searchable client list with filters

### 3. ✅ Task Board (Kanban)
- Visual task board: Docs Pending → In Progress → Under Review → Filed → Done
- One-click status updates
- Priority management (High/Medium/Low)
- Task assignment to team members
- Due date tracking with overdue alerts

### 4. 📁 Document Vault
- Secure per-client document storage
- Upload any file type (PDF, Word, Excel, Images)
- Document type tagging and search
- One-click download

### 5. 📅 Deadline Tracker
- Create compliance deadlines for each client
- 3-tier urgency display (7 days, 3 days, same day)
- One-click "Mark Done" functionality
- Color-coded urgency levels
- Filter by overdue/upcoming/completed

### 6. ⏱ Time Logging
- Log billable hours against clients and services
- Auto-calculate invoice amounts
- Billable vs non-billable categorization
- Daily time entry with hourly rates

### 7. 🧾 Invoices & Billing
- Create professional invoices with line items
- Status tracking: Draft → Sent → Paid
- Mark invoices as paid
- Revenue and collection analytics

### 8. 📊 Analytics Dashboard
- Revenue trend (line chart - last 12 months)
- Revenue by service type (pie chart)
- Top 10 clients by billing (bar chart)
- Team utilization (hours logged by team member)
- Practice health KPIs

### 9. 🌐 Client Portal
- Secure separate login for clients
- View their tasks and work status
- Download their documents
- In-app messaging with CA team
- No more WhatsApp clutter!

### 10. 👤 Team Management
- Three roles: Admin CA (full access), Staff (limited), Client (portal only)
- Add/deactivate team members
- Link client users to client profiles
- Role-based access control on all routes

---

## 🏗 Architecture

```
easyca.ai/
├── frontend/              # React 18 + TypeScript
│   ├── src/
│   │   ├── api/           # Axios API client
│   │   ├── contexts/      # Auth context
│   │   ├── pages/         # All page components
│   │   └── components/    # Shared components
│   ├── Dockerfile
│   └── nginx.conf
├── backend/               # Node.js + Express
│   ├── src/
│   │   ├── routes/        # All API routes
│   │   ├── middleware/    # Auth middleware
│   │   └── utils/         # Logger, helpers
│   ├── prisma/
│   │   └── schema.prisma  # Database schema
│   └── Dockerfile
└── docker-compose.yml     # One-command setup
```

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Custom CSS |
| Charts | Recharts |
| Routing | React Router v6 |
| HTTP Client | Axios |
| Backend | Node.js, Express 4 |
| Database | PostgreSQL 15 |
| ORM | Prisma 5 |
| Auth | JWT (access + refresh tokens) |
| File Upload | Multer |
| Logging | Winston |
| Security | Helmet, CORS, Rate Limiting |
| Container | Docker, Docker Compose |
| Web Server | Nginx (production) |

## 📋 API Reference

### Authentication
- `POST /api/auth/register` - Register new CA firm
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user

### Clients
- `GET /api/clients` - List clients (with search/filter)
- `POST /api/clients` - Create client
- `GET /api/clients/:id` - Get client details
- `PUT /api/clients/:id` - Update client
- `DELETE /api/clients/:id` - Delete client

### Tasks
- `GET /api/tasks` - List tasks (with filters)
- `POST /api/tasks` - Create task
- `PUT /api/tasks/:id` - Update task (including status)
- `DELETE /api/tasks/:id` - Delete task

### Documents
- `GET /api/documents` - List documents
- `POST /api/documents/upload` - Upload document
- `GET /api/documents/:id/download` - Download document
- `DELETE /api/documents/:id` - Delete document

### Deadlines
- `GET /api/deadlines` - List deadlines
- `POST /api/deadlines` - Create deadline
- `PUT /api/deadlines/:id` - Update deadline
- `DELETE /api/deadlines/:id` - Delete deadline

### Time Logs
- `GET /api/time-logs` - List time logs
- `POST /api/time-logs` - Create time log
- `PUT /api/time-logs/:id` - Update time log
- `DELETE /api/time-logs/:id` - Delete time log

### Invoices
- `GET /api/invoices` - List invoices
- `POST /api/invoices` - Create invoice
- `GET /api/invoices/:id` - Get invoice details
- `PATCH /api/invoices/:id/status` - Update status
- `DELETE /api/invoices/:id` - Delete invoice

### Analytics
- `GET /api/analytics/dashboard` - Dashboard KPIs
- `GET /api/analytics/revenue` - Monthly revenue
- `GET /api/analytics/revenue-by-service` - Revenue by service
- `GET /api/analytics/top-clients` - Top clients by billing
- `GET /api/analytics/utilization` - Team utilization

### Team Management
- `GET /api/users` - List team members
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user

### Messages
- `GET /api/messages` - Get messages for a client
- `POST /api/messages` - Send message

## 🔧 Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/easyca_db
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

## 🚀 Development Setup (Without Docker)

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your PostgreSQL connection string
npx prisma migrate deploy
npx prisma generate
node src/seed.js
npm start
```

### Frontend
```bash
cd frontend
npm install
npm start
```

## 🔒 Security Features

- JWT authentication with refresh token rotation
- Role-based access control (Admin CA, Staff, Client)
- Rate limiting on all API routes
- Helmet.js security headers
- CORS protection
- Input validation with express-validator
- File type and size validation for uploads
- Password hashing with bcrypt (12 rounds)

## 📦 Demo Data Included

- **3 CA Firms** with realistic details
- **15 Clients** with services (GST, ITR, TDS, Audit, ROC, Compliance)
- **30 Tasks** across all workflow stages
- **10 Deadlines** (overdue, upcoming, completed)
- **50 Time Logs** with billable amounts
- **8 Invoices** (paid, sent, overdue, draft)
- **3 User Roles** ready to test

## 💡 Business Value

This tool helps CA firms:
- **Recover 15-20% lost revenue** through time logging
- **Zero missed deadlines** with automated tracking
- **Save 30-45 min/day** on document searches
- **Professional client communication** vs WhatsApp
- **Full practice visibility** in one dashboard

---

Built with ❤️ for India's 4 lakh+ Chartered Accountants

**easyca.ai** — *Manage your practice. Not your WhatsApp.*
