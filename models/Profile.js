const { query } = require('../config/database');

// Profile Model
const Profile = {
  // Get profile by user_id (without binary image data)
  findByUserId: async (userId) => {
    try {
      const result = await query(
        `SELECT id, user_id, 
                avatar_file_name, avatar_mime_type, avatar_file_size,
                cover_file_name, cover_mime_type, cover_file_size,
                name, bio, location, website, created_at, updated_at 
         FROM profile WHERE user_id = $1`,
        [userId]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Get profile by id (without binary image data)
  findById: async (id) => {
    try {
      const result = await query(
        `SELECT id, user_id, 
                avatar_file_name, avatar_mime_type, avatar_file_size,
                cover_file_name, cover_mime_type, cover_file_size,
                name, bio, location, website, created_at, updated_at 
         FROM profile WHERE id = $1`,
        [id]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Create new profile (without images)
  create: async (profileData) => {
    try {
      const { user_id, name, bio, location, website } = profileData;
      const result = await query(
        `INSERT INTO profile (user_id, name, bio, location, website) 
         VALUES ($1, $2, $3, $4, $5) 
         RETURNING id, user_id, avatar_file_name, avatar_mime_type, avatar_file_size,
                   cover_file_name, cover_mime_type, cover_file_size,
                   name, bio, location, website, created_at, updated_at`,
        [user_id, name, bio, location, website]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Update profile (without images)
  update: async (userId, profileData) => {
    try {
      const { name, bio, location, website } = profileData;
      const result = await query(
        `UPDATE profile 
         SET name = COALESCE($1, name),
             bio = COALESCE($2, bio),
             location = COALESCE($3, location),
             website = COALESCE($4, website)
         WHERE user_id = $5
         RETURNING id, user_id, avatar_file_name, avatar_mime_type, avatar_file_size,
                   cover_file_name, cover_mime_type, cover_file_size,
                   name, bio, location, website, created_at, updated_at`,
        [name, bio, location, website, userId]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Delete profile
  delete: async (userId) => {
    try {
      const result = await query('DELETE FROM profile WHERE user_id = $1 RETURNING *', [userId]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Create or update profile (upsert without images)
  upsert: async (userId, profileData) => {
    try {
      const { name, bio, location, website } = profileData;
      const result = await query(
        `INSERT INTO profile (user_id, name, bio, location, website)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (user_id) 
         DO UPDATE SET
           name = COALESCE(EXCLUDED.name, profile.name),
           bio = COALESCE(EXCLUDED.bio, profile.bio),
           location = COALESCE(EXCLUDED.location, profile.location),
           website = COALESCE(EXCLUDED.website, profile.website)
         RETURNING id, user_id, avatar_file_name, avatar_mime_type, avatar_file_size,
                   cover_file_name, cover_mime_type, cover_file_size,
                   name, bio, location, website, created_at, updated_at`,
        [userId, name, bio, location, website]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Upload avatar image
  uploadAvatar: async (userId, imageData) => {
    try {
      const { file_name, mime_type, file_size, image_data } = imageData;
      const result = await query(
        `UPDATE profile 
         SET avatar_file_name = $1,
             avatar_mime_type = $2,
             avatar_file_size = $3,
             avatar_image_data = $4
         WHERE user_id = $5
         RETURNING id, user_id, avatar_file_name, avatar_mime_type, avatar_file_size,
                   name, created_at, updated_at`,
        [file_name, mime_type, file_size, image_data, userId]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Upload cover image
  uploadCover: async (userId, imageData) => {
    try {
      const { file_name, mime_type, file_size, image_data } = imageData;
      const result = await query(
        `UPDATE profile 
         SET cover_file_name = $1,
             cover_mime_type = $2,
             cover_file_size = $3,
             cover_image_data = $4
         WHERE user_id = $5
         RETURNING id, user_id, cover_file_name, cover_mime_type, cover_file_size,
                   name, created_at, updated_at`,
        [file_name, mime_type, file_size, image_data, userId]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Get avatar image data
  getAvatar: async (userId) => {
    try {
      const result = await query(
        'SELECT avatar_image_data, avatar_mime_type, avatar_file_size FROM profile WHERE user_id = $1',
        [userId]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Get cover image data
  getCover: async (userId) => {
    try {
      const result = await query(
        'SELECT cover_image_data, cover_mime_type, cover_file_size FROM profile WHERE user_id = $1',
        [userId]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Delete avatar
  deleteAvatar: async (userId) => {
    try {
      const result = await query(
        `UPDATE profile 
         SET avatar_file_name = NULL,
             avatar_mime_type = NULL,
             avatar_file_size = NULL,
             avatar_image_data = NULL
         WHERE user_id = $1
         RETURNING id`,
        [userId]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Delete cover
  deleteCover: async (userId) => {
    try {
      const result = await query(
        `UPDATE profile 
         SET cover_file_name = NULL,
             cover_mime_type = NULL,
             cover_file_size = NULL,
             cover_image_data = NULL
         WHERE user_id = $1
         RETURNING id`,
        [userId]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Get user statistics
  getUserStats: async (userId) => {
    try {
      const result = await query(
        `SELECT 
          COUNT(DISTINCT m.id) as total_trips,
          COUNT(DISTINCT m.park_name) as parks_visited,
          COALESCE(SUM(m.total_expense), 0) as total_expense,
          COUNT(DISTINCT mp.place_name) as provinces
         FROM memory m
         LEFT JOIN memory_places mp ON m.id = mp.memory_id
         WHERE m.user_id = $1`,
        [userId]
      );
      
      const stats = result.rows[0];
      
      return {
        totalTrips: parseInt(stats.total_trips) || 0,
        parksVisited: parseInt(stats.parks_visited) || 0,
        totalExpense: parseFloat(stats.total_expense) || 0,
        provinces: parseInt(stats.provinces) || 0
      };
    } catch (error) {
      throw error;
    }
  }
};

module.exports = Profile;
