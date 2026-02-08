-- Create plants table
CREATE TABLE IF NOT EXISTS plants (
    id SERIAL PRIMARY KEY,
    species_name VARCHAR(255) NOT NULL,
    planting_date DATE NOT NULL,
    status VARCHAR(50) NOT NULL CHECK (status IN ('planned', 'planted', 'growing', 'harvested', 'archived')),
    watering_interval_days INTEGER,
    days_to_maturity INTEGER,
    watering_amount VARCHAR(255),
    last_watered_date DATE,
    harvest_date DATE,
    sowing_depth VARCHAR(100),
    harvest_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create task_logs table
CREATE TABLE IF NOT EXISTS task_logs (
    id SERIAL PRIMARY KEY,
    plant_id INTEGER NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
    task_type VARCHAR(50) NOT NULL CHECK (task_type IN ('watering', 'planting', 'harvesting')),
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT
);

-- Create settings table
CREATE TABLE IF NOT EXISTS settings (
    id SERIAL PRIMARY KEY,
    webhook_url TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default settings row
INSERT INTO settings (webhook_url) VALUES (NULL);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_plants_status ON plants(status);
CREATE INDEX IF NOT EXISTS idx_plants_planting_date ON plants(planting_date);
CREATE INDEX IF NOT EXISTS idx_task_logs_plant_id ON task_logs(plant_id);
CREATE INDEX IF NOT EXISTS idx_task_logs_completed_at ON task_logs(completed_at);
