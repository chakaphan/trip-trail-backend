const { pool, query } = require('../config/database');

class Memory {
  // Create new memory with related data
  static async create(memoryData) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Insert main memory record
      const memoryResult = await client.query(
        `INSERT INTO memory (user_id, park_name, start_date, end_date, duration_days, 
         location_lat, location_lng, impression, tips, privacy_level, total_expense)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         RETURNING *`,
        [
          memoryData.user_id,
          memoryData.park_name,
          memoryData.start_date,
          memoryData.end_date,
          memoryData.duration_days,
          memoryData.location_lat || null,
          memoryData.location_lng || null,
          memoryData.impression,
          memoryData.tips,
          memoryData.privacy_level || 'friends',
          memoryData.total_expense || 0
        ]
      );

      const memory = memoryResult.rows[0];

      // Insert places if provided
      if (memoryData.places && memoryData.places.length > 0) {
        for (const place of memoryData.places) {
          await client.query(
            'INSERT INTO memory_places (memory_id, place_name) VALUES ($1, $2)',
            [memory.id, place]
          );
        }
      }

      // Insert expenses if provided
      if (memoryData.expenses && memoryData.expenses.length > 0) {
        for (const expense of memoryData.expenses) {
          await client.query(
            'INSERT INTO memory_expenses (memory_id, category, amount) VALUES ($1, $2, $3)',
            [memory.id, expense.category, expense.amount]
          );
        }
      }

      await client.query('COMMIT');
      return memory;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Get memory by ID with all related data
  static async findById(memoryId, userId = null) {
    const queryText = `
      SELECT m.*,
             COALESCE(
               json_agg(DISTINCT jsonb_build_object('id', mp.id, 'place_name', mp.place_name)) 
               FILTER (WHERE mp.id IS NOT NULL), '[]'
             ) as places,
             COALESCE(
               json_agg(DISTINCT jsonb_build_object('id', me.id, 'category', me.category, 'amount', me.amount)) 
               FILTER (WHERE me.id IS NOT NULL), '[]'
             ) as expenses,
             (SELECT COUNT(*) FROM memory_photos WHERE memory_id = m.id) as photo_count
      FROM memory m
      LEFT JOIN memory_places mp ON m.id = mp.memory_id
      LEFT JOIN memory_expenses me ON m.id = me.memory_id
      WHERE m.id = $1 ${userId ? 'AND m.user_id = $2' : ''}
      GROUP BY m.id
    `;

    const params = userId ? [memoryId, userId] : [memoryId];
    const result = await query(queryText, params);
    return result.rows[0];
  }

  // Get all memories for a user
  static async findByUserId(userId, options = {}) {
    const { limit = 50, offset = 0, privacyLevel } = options;
    
    let queryText = `
      SELECT m.*,
             (SELECT COUNT(*) FROM memory_photos WHERE memory_id = m.id) as photo_count,
             (SELECT file_name FROM memory_photos WHERE memory_id = m.id ORDER BY sort_order LIMIT 1) as cover_photo
      FROM memory m
      WHERE m.user_id = $1
    `;

    const params = [userId];
    let paramIndex = 2;

    if (privacyLevel) {
      queryText += ` AND m.privacy_level = $${paramIndex}`;
      params.push(privacyLevel);
      paramIndex++;
    }

    queryText += ` ORDER BY m.start_date DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);

    const result = await query(queryText, params);
    return result.rows;
  }

  // Get all public memories (for explore page)
  static async findPublic(options = {}) {
    const { limit = 50, offset = 0, parkName } = options;
    
    let queryText = `
      SELECT m.*,
             u.name as user_name,
             (SELECT COUNT(*) FROM memory_photos WHERE memory_id = m.id) as photo_count
      FROM memory m
      JOIN users u ON m.user_id = u.id
      WHERE m.privacy_level = 'public'
    `;

    const params = [];
    let paramIndex = 1;

    if (parkName) {
      queryText += ` AND m.park_name ILIKE $${paramIndex}`;
      params.push(`%${parkName}%`);
      paramIndex++;
    }

    queryText += ` ORDER BY m.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);

    const result = await query(queryText, params);
    return result.rows;
  }

  // Update memory
  static async update(memoryId, userId, memoryData) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Update main memory record
      const updateFields = [];
      const params = [];
      let paramIndex = 1;

      if (memoryData.park_name !== undefined) {
        updateFields.push(`park_name = $${paramIndex++}`);
        params.push(memoryData.park_name);
      }
      if (memoryData.start_date !== undefined) {
        updateFields.push(`start_date = $${paramIndex++}`);
        params.push(memoryData.start_date);
      }
      if (memoryData.end_date !== undefined) {
        updateFields.push(`end_date = $${paramIndex++}`);
        params.push(memoryData.end_date);
      }
      if (memoryData.duration_days !== undefined) {
        updateFields.push(`duration_days = $${paramIndex++}`);
        params.push(memoryData.duration_days);
      }
      if (memoryData.impression !== undefined) {
        updateFields.push(`impression = $${paramIndex++}`);
        params.push(memoryData.impression);
      }
      if (memoryData.tips !== undefined) {
        updateFields.push(`tips = $${paramIndex++}`);
        params.push(memoryData.tips);
      }
      if (memoryData.privacy_level !== undefined) {
        updateFields.push(`privacy_level = $${paramIndex++}`);
        params.push(memoryData.privacy_level);
      }
      if (memoryData.total_expense !== undefined) {
        updateFields.push(`total_expense = $${paramIndex++}`);
        params.push(memoryData.total_expense);
      }
      if (memoryData.location_lat !== undefined) {
        updateFields.push(`location_lat = $${paramIndex++}`);
        params.push(memoryData.location_lat);
      }
      if (memoryData.location_lng !== undefined) {
        updateFields.push(`location_lng = $${paramIndex++}`);
        params.push(memoryData.location_lng);
      }

      params.push(memoryId, userId);
      
      const result = await client.query(
        `UPDATE memory SET ${updateFields.join(', ')} 
         WHERE id = $${paramIndex} AND user_id = $${paramIndex + 1}
         RETURNING *`,
        params
      );

      if (result.rows.length === 0) {
        throw new Error('Memory not found or unauthorized');
      }

      // Update places if provided
      if (memoryData.places !== undefined) {
        await client.query('DELETE FROM memory_places WHERE memory_id = $1', [memoryId]);
        for (const place of memoryData.places) {
          await client.query(
            'INSERT INTO memory_places (memory_id, place_name) VALUES ($1, $2)',
            [memoryId, place]
          );
        }
      }

      // Update expenses if provided
      if (memoryData.expenses !== undefined) {
        await client.query('DELETE FROM memory_expenses WHERE memory_id = $1', [memoryId]);
        for (const expense of memoryData.expenses) {
          await client.query(
            'INSERT INTO memory_expenses (memory_id, category, amount) VALUES ($1, $2, $3)',
            [memoryId, expense.category, expense.amount]
          );
        }
      }

      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Delete memory
  static async delete(memoryId, userId) {
    const result = await query(
      'DELETE FROM memory WHERE id = $1 AND user_id = $2 RETURNING *',
      [memoryId, userId]
    );
    return result.rows[0];
  }

  // Photo operations
  static async addPhoto(memoryId, photoData) {
    console.log('Memory.addPhoto called with:', {
      memoryId,
      fileName: photoData.file_name,
      mimeType: photoData.mime_type,
      fileSize: photoData.file_size,
      sortOrder: photoData.sort_order,
      hasImageData: !!photoData.image_data,
      imageDataLength: photoData.image_data?.length
    });

    const result = await query(
      `INSERT INTO memory_photos (memory_id, file_name, mime_type, file_size, image_data, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, memory_id, file_name, mime_type, file_size, sort_order, created_at`,
      [
        memoryId,
        photoData.file_name,
        photoData.mime_type,
        photoData.file_size,
        photoData.image_data,
        photoData.sort_order || 0
      ]
    );
    
    console.log('Photo inserted into DB:', result.rows[0]);
    return result.rows[0];
  }

  static async getPhotos(memoryId) {
    const result = await query(
      `SELECT id, memory_id, file_name, mime_type, file_size, sort_order, created_at
       FROM memory_photos
       WHERE memory_id = $1
       ORDER BY sort_order, created_at`,
      [memoryId]
    );
    return result.rows;
  }

  static async getPhotoData(photoId, memoryId) {
    const result = await query(
      'SELECT * FROM memory_photos WHERE id = $1 AND memory_id = $2',
      [photoId, memoryId]
    );
    return result.rows[0];
  }

  static async deletePhoto(photoId, memoryId) {
    const result = await query(
      'DELETE FROM memory_photos WHERE id = $1 AND memory_id = $2 RETURNING id',
      [photoId, memoryId]
    );
    return result.rows[0];
  }

  static async updatePhotoOrder(photoId, memoryId, sortOrder) {
    const result = await query(
      'UPDATE memory_photos SET sort_order = $1 WHERE id = $2 AND memory_id = $3 RETURNING *',
      [sortOrder, photoId, memoryId]
    );
    return result.rows[0];
  }
}

module.exports = Memory;
