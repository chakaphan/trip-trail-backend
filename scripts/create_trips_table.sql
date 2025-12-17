-- ====================================================
-- Table: memory (ทริปหลัก - Step 1, 3, 4)
-- ====================================================
CREATE TABLE memory (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Step 1: Location Info
    park_name       VARCHAR(255) NOT NULL,
    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,
    duration_days   INT NOT NULL,
    location_lat    DECIMAL(10,7),
    location_lng    DECIMAL(10,7),

    -- Step 3: Trip Details
    impression      TEXT,
    tips            TEXT,

    -- Step 4: Share Settings
    privacy_level   VARCHAR(20) DEFAULT 'friends',

    -- Summary
    total_expense   NUMERIC(12,2) DEFAULT 0,

    created_at      TIMESTAMP DEFAULT NOW(),
    updated_at      TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_memory_user ON memory(user_id);
CREATE INDEX idx_memory_park_name ON memory(park_name);
CREATE INDEX idx_memory_privacy_level ON memory(privacy_level);
CREATE INDEX idx_memory_start_date ON memory(start_date DESC);


-- ====================================================
-- Table: memory_places (สถานที่ย่อย - Step 3)
-- ====================================================
CREATE TABLE memory_places (
    id          BIGSERIAL PRIMARY KEY,
    memory_id   BIGINT NOT NULL REFERENCES memory(id) ON DELETE CASCADE,
    place_name  VARCHAR(255) NOT NULL,
    created_at  TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_memory_places_memory_id ON memory_places(memory_id);


-- ====================================================
-- Table: memory_photos (IMAGE ONLY, เก็บ bytea)
-- ====================================================
CREATE TABLE memory_photos (
    id          BIGSERIAL PRIMARY KEY,
    memory_id   BIGINT NOT NULL REFERENCES memory(id) ON DELETE CASCADE,

    -- Image metadata
    file_name   VARCHAR(255) NOT NULL,
    mime_type   VARCHAR(50) NOT NULL,     -- เช่น image/jpeg, image/png
    file_size   BIGINT NOT NULL,          -- bytes

    -- Binary Image
    image_data  BYTEA NOT NULL,           -- เก็บรูปที่นี่โดยตรง

    sort_order  INT DEFAULT 0,
    created_at  TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_memory_photos_memory_id ON memory_photos(memory_id);
CREATE INDEX idx_memory_photos_sort_order ON memory_photos(memory_id, sort_order);


-- ====================================================
-- Table: memory_expenses (ค่าใช้จ่ายตามหมวด)
-- ====================================================
CREATE TABLE memory_expenses (
    id          BIGSERIAL PRIMARY KEY,
    memory_id   BIGINT NOT NULL REFERENCES memory(id) ON DELETE CASCADE,
    category    VARCHAR(100) NOT NULL,
    amount      NUMERIC(12,2) DEFAULT 0,
    created_at  TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_memory_expenses_memory_id ON memory_expenses(memory_id);


-- ====================================================
-- Trigger: auto update updated_at
-- ====================================================
CREATE OR REPLACE FUNCTION update_memory_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_memory_timestamp
BEFORE UPDATE ON memory
FOR EACH ROW
EXECUTE FUNCTION update_memory_updated_at();


-- ====================================================
-- Comments
-- ====================================================
COMMENT ON TABLE memory IS 'User trip memories (main table)';
COMMENT ON TABLE memory_places IS 'Places visited during each trip';
COMMENT ON TABLE memory_photos IS 'Trip images stored as bytea binary';
COMMENT ON TABLE memory_expenses IS 'Trip expenses by category';
COMMENT ON COLUMN memory_photos.image_data IS 'Binary image data (bytea)';
COMMENT ON COLUMN memory_photos.mime_type IS 'MIME type of uploaded image';
COMMENT ON COLUMN memory_photos.sort_order IS 'Order of photos for display';
