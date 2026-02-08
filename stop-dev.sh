#!/bin/bash

echo "🧹 Cleaning up VeggieMan development environment..."

# Stop backend if running
echo "Stopping backend..."
pkill -f "node server.js" 2>/dev/null

# Stop frontend if running  
echo "Stopping frontend..."
pkill -f "react-scripts" 2>/dev/null

# Stop and remove database container
if podman ps -a | grep -q veggieman-db; then
    echo "Stopping and removing database container..."
    podman stop veggieman-db 2>/dev/null
    podman rm veggieman-db 2>/dev/null
fi

echo "✅ Cleanup complete"
