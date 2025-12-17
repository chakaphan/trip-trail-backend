const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'triptrail',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
});

async function addLocationColumns() {
  const client = await pool.connect();
  try {
    console.log('🔄 Adding location columns to memory table...');

    // Check if columns exist
    const checkQuery = `
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'memory' 
        AND column_name IN ('location_lat', 'location_lng')
    `;
    const existing = await client.query(checkQuery);
    const existingColumns = existing.rows.map(row => row.column_name);

    // Add location_lat if it doesn't exist
    if (!existingColumns.includes('location_lat')) {
      await client.query('ALTER TABLE memory ADD COLUMN location_lat DECIMAL(10,7)');
      console.log('✅ Added location_lat column');
    } else {
      console.log('ℹ️  location_lat column already exists');
    }

    // Add location_lng if it doesn't exist
    if (!existingColumns.includes('location_lng')) {
      await client.query('ALTER TABLE memory ADD COLUMN location_lng DECIMAL(10,7)');
      console.log('✅ Added location_lng column');
    } else {
      console.log('ℹ️  location_lng column already exists');
    }

    // Verify the columns
    const verifyQuery = `
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'memory' 
        AND column_name IN ('location_lat', 'location_lng')
      ORDER BY ordinal_position
    `;
    const result = await client.query(verifyQuery);
    
    console.log('\n📋 Current location columns in memory table:');
    result.rows.forEach(row => {
      console.log(`  - ${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable})`);
    });

    console.log('\n✅ Migration completed successfully!');
  } catch (error) {
    console.error('❌ Error adding location columns:', error.message);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

addLocationColumns();
