-- Add location_lat and location_lng columns to memory table if they don't exist

-- Check if columns exist and add them if they don't
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='memory' AND column_name='location_lat') THEN
        ALTER TABLE memory ADD COLUMN location_lat DECIMAL(10,7);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='memory' AND column_name='location_lng') THEN
        ALTER TABLE memory ADD COLUMN location_lng DECIMAL(10,7);
    END IF;
END $$;

-- Verify the columns were added
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'memory' 
  AND column_name IN ('location_lat', 'location_lng')
ORDER BY ordinal_position;
