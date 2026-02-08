# VeggieMan 🌱

A containerized vegetable management notification system that helps you track your garden plants and receive timely notifications for watering and harvesting tasks via Home Assistant webhooks.

## Features

- **Plant Management**: Track plants through their entire lifecycle (planned → planted → growing → harvested → archived)
- **OpenFarm Integration**: Automatically fetch plant care data (watering intervals, days to maturity, etc.) for Amsterdam/Zone 8b climate
- **Smart Notifications**: Daily cron job checks for watering and harvest due dates and sends webhook notifications
- **Task Logging**: Track all your garden activities (watering, planting, harvesting) for future analysis
- **Single User Application**: No authentication needed, perfect for personal garden management

## Architecture

The system consists of three containerized services:

1. **PostgreSQL Database** - Stores plants, task logs, and settings
2. **Node.js/Express Backend** - RESTful API with node-cron scheduler
3. **React Frontend** - Responsive dashboard for plant management

## Prerequisites

- Docker and Docker Compose installed
- Home Assistant instance with webhook integration (optional, for notifications)

## Quick Start

### 1. Clone and Configure

```bash
cd /home/booleanBoy/Dev/projects/veggieman

# Copy environment variables
cp .env.example .env

# Edit .env if needed (default values work for Docker setup)
```

### 2. Start the Application

```bash
# Build and start all services
docker-compose up -d

# Check logs
docker-compose logs -f
```

### 3. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001/api
- **Health Check**: http://localhost:3001/health

### 4. Configure Webhook (Optional)

1. Navigate to Settings in the web interface
2. Enter your Home Assistant webhook URL (e.g., `http://homeassistant.local:8123/api/webhook/veggieman`)
3. Save settings

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `POSTGRES_DB` | Database name | `veggieman` |
| `POSTGRES_USER` | Database user | `veggieman_user` |
| `POSTGRES_PASSWORD` | Database password | `veggieman_pass` |
| `NODE_ENV` | Node environment | `production` |
| `PORT` | Backend port | `3001` |
| `DB_HOST` | Database host | `postgres` |
| `DB_PORT` | Database port | `5432` |
| `TZ` | Timezone for cron jobs | `Europe/Amsterdam` |
| `REACT_APP_API_URL` | Backend API URL | `http://localhost:3001/api` |

## Database Schema

### Plants Table
```sql
- id (serial primary key)
- species_name (varchar)
- planting_date (date)
- status (enum: planned, planted, growing, harvested, archived)
- watering_interval_days (integer)
- days_to_maturity (integer)
- watering_amount (varchar)
- last_watered_date (date)
- harvest_date (date)
- sowing_depth (varchar)
- harvest_notes (text)
- created_at (timestamp)
```

### Task Logs Table
```sql
- id (serial primary key)
- plant_id (foreign key)
- task_type (enum: watering, planting, harvesting)
- completed_at (timestamp)
- notes (text)
```

### Settings Table
```sql
- id (serial primary key)
- webhook_url (text)
- updated_at (timestamp)
```

## API Endpoints

### Plants
- `GET /api/plants` - Get all plants (optional: ?status=planted)
- `GET /api/plants/:id` - Get single plant
- `GET /api/plants/search/openfarm?q=tomato` - Search OpenFarm
- `GET /api/plants/openfarm/:slug` - Get crop details from OpenFarm
- `POST /api/plants` - Create new plant
- `PUT /api/plants/:id` - Update plant
- `DELETE /api/plants/:id` - Delete plant

### Settings
- `GET /api/settings` - Get webhook settings
- `PUT /api/settings` - Update webhook URL

### Task Logs
- `GET /api/task-logs` - Get all task logs
- `GET /api/task-logs/plant/:plantId` - Get logs for specific plant
- `POST /api/task-logs` - Create task log

## Notification System

The system runs a daily cron job at **7:00 AM Europe/Amsterdam timezone** that:

1. Checks all plants with status "planted" or "growing"
2. Calculates if watering or harvesting is due **today**
3. Sends webhook POST requests to configured Home Assistant URL

### Webhook Payload Example

**Watering Notification:**
```json
{
  "plant_name": "Tomato",
  "plant_id": 1,
  "task_type": "watering",
  "watering_amount": "1-2 inches per week",
  "details": "Water Tomato. Amount: 1-2 inches per week"
}
```

**Harvest Notification:**
```json
{
  "plant_name": "Carrot",
  "plant_id": 2,
  "task_type": "harvesting",
  "details": "Carrot is ready to harvest! Pull gently from soil",
  "harvest_notes": "Pull gently from soil"
}
```

## Development

### Running Without Docker/Podman

If you prefer to run the application locally without containers:

**Option 1: Using the start script (Recommended for Podman users)**

```bash
# Make the script executable (first time only)
chmod +x start-dev.sh

# Run the script to start PostgreSQL
./start-dev.sh

# In one terminal, start the backend
cd backend
npm install  # first time only
npm start

# In another terminal, start the frontend
cd frontend
npm install  # first time only
npm start
```

**Option 2: Manual setup**

1. **Start PostgreSQL** (using Podman/Docker):
```bash
# Using Podman
podman run -d --name veggieman-db \
  -e POSTGRES_DB=veggieman \
  -e POSTGRES_USER=veggieman_user \
  -e POSTGRES_PASSWORD=veggieman_pass \
  -p 5432:5432 \
  docker.io/library/postgres:16-alpine

# Wait for PostgreSQL to start (5 seconds)
sleep 5

# Initialize the database schema
cat backend/db/init.sql | podman exec -i veggieman-db psql -U veggieman_user -d veggieman

# Using Docker (replace 'podman' with 'docker' in above commands)
```

2. **Configure environment variables**:
```bash
# Create .env file in backend directory
cat > backend/.env << 'EOF'
NODE_ENV=development
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=veggieman
DB_USER=veggieman_user
DB_PASSWORD=veggieman_pass
TZ=Europe/Amsterdam
EOF
```

3. **Start the backend**:
```bash
cd backend
npm install
npm start
# Backend will be available at http://localhost:3001
```

4. **Start the frontend** (in a new terminal):
```bash
cd frontend
npm install
npm start
# Frontend will be available at http://localhost:3000
```

### Stopping the Development Environment

```bash
# Stop the backend (Ctrl+C in the terminal running it)

# Stop the frontend (Ctrl+C in the terminal running it)

# Stop and remove the database container
podman stop veggieman-db
podman rm veggieman-db

# Or just stop it to keep the data
podman stop veggieman-db

# Restart it later
podman start veggieman-db
```

### Project Structure

```
veggieman/
├── docker-compose.yml
├── .env.example
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── server.js
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── plantController.js
│   │   ├── settingsController.js
│   │   └── taskLogController.js
│   ├── routes/
│   │   ├── plantRoutes.js
│   │   ├── settingsRoutes.js
│   │   └── taskLogRoutes.js
│   ├── services/
│   │   └── openFarmService.js
│   ├── cron/
│   │   └── notificationCron.js
│   └── db/
│       └── init.sql
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── index.js
        ├── index.css
        ├── App.js
        ├── api/
        │   └── api.js
        └── pages/
            ├── PlantsPage.js
            ├── AddPlantPage.js
            ├── SettingsPage.js
            └── TaskHistoryPage.js
```

## Usage Guide

### Adding a Plant

1. Click "Add Plant" in the navigation
2. Search for a plant using the OpenFarm search (e.g., "tomato")
3. Select from autocomplete results to auto-fill data
4. Adjust planting date and other fields as needed
5. Click "Add Plant"

### Managing Plants

1. View all plants on the main "Plants" page
2. Filter by status using the filter buttons
3. Use action buttons:
   - 💧 **I watered it** - Logs watering and updates next watering date
   - 🌱 **I planted it** - Changes status from planned to planted
   - 🌱 **It's growing** - Changes status from planted to growing
   - 🌾 **I harvested it** - Logs harvest and changes status to harvested
   - 📦 **Archive** - Archives harvested plants
   - 🗑️ **Delete** - Removes plant permanently

### Viewing Task History

1. Navigate to "Task History"
2. Filter by task type (watering, planting, harvesting)
3. Review all logged activities with timestamps

### Configuring Notifications

1. Go to "Settings"
2. Enter your Home Assistant webhook URL
3. Save settings
4. Notifications will be sent daily at 7 AM for due tasks

## Troubleshooting

### Containers won't start
```bash
# Check logs
docker-compose logs

# Restart services
docker-compose restart

# Rebuild from scratch
docker-compose down -v
docker-compose up --build
```

### Database connection issues
```bash
# Check if PostgreSQL is healthy
docker-compose ps

# Connect to database manually
docker exec -it veggieman-db psql -U veggieman_user -d veggieman
```

### Frontend can't connect to backend
- Check that `REACT_APP_API_URL` matches your backend URL
- Verify nginx configuration in production builds
- Check browser console for CORS errors

### Notifications not sending
- Verify webhook URL is configured in Settings
- Check backend logs: `docker-compose logs backend`
- Manually test cron job (see Development section)
- Verify plants have watering_interval_days and last_watered_date set

## License

This project is open source and available under the MIT License.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues and questions, please open an issue on the GitHub repository.
