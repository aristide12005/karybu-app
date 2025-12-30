-- Migration: Free Platform & Senegal Market Adaptation

-- 1. Alter 'properties' table to add Senegal-specific fields
ALTER TABLE properties
ADD COLUMN IF NOT EXISTS deposit_months INT DEFAULT 2, -- Caution (e.g. 2 months)
ADD COLUMN IF NOT EXISTS advance_months INT DEFAULT 1, -- Avance (e.g. 1 month)
ADD COLUMN IF NOT EXISTS agency_fee_percentage INT DEFAULT 0, -- Agency Fee % (if applicable)
ADD COLUMN IF NOT EXISTS neighborhood TEXT, -- Quartier (Structured)
ADD COLUMN IF NOT EXISTS is_furnished BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS has_generator BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS water_meter_type TEXT CHECK (water_meter_type IN ('Woyofal', 'SDE Postpaid', 'Included'));

-- 2. Remove US-centric and Obsolete fields
ALTER TABLE properties
DROP COLUMN IF EXISTS safety_rating,
DROP COLUMN IF EXISTS school_district_rating,
DROP COLUMN IF EXISTS programs_accepted;

-- 3. Update 'profiles' (users) to remove payment tracking
-- We keep 'has_paid_access' for historical reasons but will stop using it in the app logic.
-- Alternatively, we can drop it to be clean.
ALTER TABLE profiles
DROP COLUMN IF EXISTS has_paid_access;

-- 4. Clean up Orders table if it exists (since payments are gone)
DROP TABLE IF EXISTS orders;

-- 5. Create Neighborhoods Lookup Table (Optional but good for structured data)
CREATE TABLE IF NOT EXISTS neighborhoods (
    id SERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    city TEXT DEFAULT 'Dakar'
);

-- Seed some initial popular Dakar neighborhoods
INSERT INTO neighborhoods (name) VALUES
('Almadies'), ('Mamelles'), ('Ngor'), ('Yoff'), ('Ouakam'), ('Mermoz'), 
('Sacré-Cœur'), ('Sicap Liberté'), ('Plateau'), ('Point E'), ('Fann'), 
('Hann Maristes'), ('Parcelles Assainies'), ('Guédiawaye'), ('Keur Massar')
ON CONFLICT DO NOTHING;
