CREATE TABLE profile (
  id SERIAL PRIMARY KEY,
  
  user_id INT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Avatar (image only)
  avatar_file_name  VARCHAR(255),
  avatar_mime_type  VARCHAR(50),
  avatar_file_size  BIGINT,
  avatar_image_data BYTEA,

  -- Cover (image only)
  cover_file_name   VARCHAR(255),
  cover_mime_type   VARCHAR(50),
  cover_file_size   BIGINT,
  cover_image_data  BYTEA,

  name VARCHAR(255) NOT NULL,
  bio VARCHAR(200),

  location VARCHAR(255),
  website VARCHAR(255),

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Auto update updated_at when row changes
CREATE OR REPLACE FUNCTION update_profile_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_profile_timestamp
BEFORE UPDATE ON profile
FOR EACH ROW
EXECUTE FUNCTION update_profile_updated_at();
