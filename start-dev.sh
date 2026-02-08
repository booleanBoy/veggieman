#!/bin/bash

echo "🌱 Starting VeggieMan Development Environment..."

# Check if PostgreSQL container is running
if ! podman ps | grep -q veggieman-db; then
    echo "📦 Starting PostgreSQL container..."
    podman start veggieman-db 2>/dev/null || \
    podman run -d --name veggieman-db \
        -e POSTGRES_DB=veggieman \
        -e POSTGRES_USER=veggieman_user \
        -e POSTGRES_PASSWORD=veggieman_pass \
        -p 5432:5432 \
        docker.io/library/postgres:16-alpine
    
    echo "⏳ Waiting for PostgreSQL to be ready..."
    sleep 5
    
    # Initialize database if needed
    if ! podman exec veggieman-db psql -U veggieman_user -d veggieman -c "\dt" | grep -q "plants"; then
        echo "🔧 Initializing database schema..."
        cat backend/db/init.sql | podman exec -i veggieman-db psql -U veggieman_user -d veggieman
    fi
fi

echo "✅ PostgreSQL is running"
echo ""
echo "To start the backend:"
echo "  cd backend && npm start"
echo ""
echo "To start the frontend (in another terminal):"
echo "  cd frontend && npm install && npm start"
echo ""
echo "Backend API: http://localhost:3001"
echo "Frontend UI: http://localhost:3000"
