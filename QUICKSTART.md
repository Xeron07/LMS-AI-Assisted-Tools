# Quick Start Guide

## 📁 Project Structure

```
lms-ai-tools/
├── backend/                 # Express.js API (port 3001)
│   ├── routes/             # API endpoints
│   ├── server.js           # Main server
│   ├── aiService.js        # AI integration
│   ├── auth.js             # JWT middleware
│   ├── pool.js             # Database connection
│   ├── schema.sql          # Database schema
│   ├── package.json
│   └── .env.example        # Configuration template
│
├── frontend/                # Next.js Dashboard (port 3000)
│   ├── app/                # Pages & layout
│   ├── components/         # React components
│   ├── lib/                # API client
│   ├── package.json
│   └── .env.local.example  # Configuration template
│
├── package.json            # Root package (unified scripts)
└── README.md              # Full documentation
```

## ⚡ Fast Start (5 minutes)

```bash
# 1. Database (one time)
createdb lms_ai
psql -d lms_ai -f backend/schema.sql

# 2. Configure
cp backend/.env.example backend/.env
# Edit backend/.env: add DB credentials & AI key

# 3. Install & Run
npm install          # Install all dependencies
npm run dev          # Start both backend & frontend
```

## 🎯 Access Points

| Service | URL | Credentials |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | None needed for demo |
| Backend Health | http://localhost:3001/health | - |
| API Docs | See README.md | - |

## 📝 Required Environment Variables

### backend/.env
```bash
DB_HOST=localhost
DB_PORT=5432
DB_NAME=lms_ai
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=generate_random_secret_here
AI_PROVIDER_KEY=get_from_openrouter_ai
```

### frontend/.env.local
```bash
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## 🔧 Common Commands

```bash
npm install              # Install all dependencies
npm run dev              # Start both (dev mode)
npm run dev:backend      # Start backend only
npm run dev:frontend     # Start frontend only
npm run build            # Build frontend for production
```

## 🐛 Troubleshooting

**Backend won't start?**
- Check PostgreSQL is running: `sudo systemctl status postgresql`
- Verify .env file exists and is configured
- Check port 3001 is not in use

**Frontend can't connect to backend?**
- Verify backend is running: `curl http://localhost:3001/health`
- Check NEXT_PUBLIC_API_URL in frontend/.env.local
- Check CORS settings in backend/.env (FRONTEND_URL)

**AI errors?**
- Verify AI_PROVIDER_KEY is valid
- Check OpenRouter API status
- Review backend logs for error details

## 📚 Full Documentation

See [README.md](README.md) for complete API documentation, architecture details, and more.
