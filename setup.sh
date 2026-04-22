#!/bin/bash

# LMS AI-Assisted Tools - Setup Script
# This script helps you set up the development environment

echo "🚀 LMS AI-Assisted Tools - Setup"
echo "================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    echo "   Download from: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"
echo ""

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL is not installed. Please install PostgreSQL 12+ first."
    echo "   Download from: https://www.postgresql.org/download/"
    exit 1
fi

echo "✅ PostgreSQL version: $(psql --version)"
echo ""

# Backend Setup
echo "📦 Setting up backend..."
cd backend

if [ ! -f .env ]; then
    echo "   Creating .env from .env.example..."
    cp .env.example .env
    echo "   ⚠️  Please edit backend/.env with your configuration:"
    echo "      - Database credentials"
    echo "      - JWT_SECRET"
    echo "      - AI_PROVIDER_KEY (get from https://openrouter.ai)"
else
    echo "   ✅ .env already exists"
fi

echo "   Installing dependencies..."
npm install

echo ""
cd ..

# Frontend Setup
echo "📦 Setting up frontend..."
cd frontend

if [ ! -f .env.local ]; then
    echo "   Creating .env.local from .env.local.example..."
    cp .env.local.example .env.local
    echo "   ✅ .env.local created"
else
    echo "   ✅ .env.local already exists"
fi

echo "   Installing dependencies..."
npm install

echo ""
cd ..

# Database Setup
echo "🗄️  Database Setup"
echo "   Please run the following commands to set up your database:"
echo ""
echo "   1. Create database:"
echo "      createdb lms_ai"
echo ""
echo "   2. Run schema:"
echo "      psql -d lms_ai -f backend/schema.sql"
echo ""
echo "   3. (Optional) Insert sample data:"
echo "      psql -d lms_ai -f backend/sample-data.sql"
echo ""

echo "✅ Setup complete!"
echo ""
echo "📝 Next steps:"
echo "   1. Configure backend/.env with your credentials"
echo "   2. Set up the database (see commands above)"
echo "   3. Start backend: cd backend && npm run dev"
echo "   4. Start frontend: cd frontend && npm run dev"
echo ""
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:3001"
echo ""
