const { query } = require('../config/database');

// User Model
const User = {
  // Get all users
  findAll: async () => {
    try {
      const result = await query('SELECT * FROM users ORDER BY id ASC');
      return result.rows;
    } catch (error) {
      throw error;
    }
  },

  // Get user by ID
  findById: async (id) => {
    try {
      const result = await query('SELECT * FROM users WHERE id = $1', [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Get user by email
  findByEmail: async (email) => {
    try {
      const result = await query('SELECT * FROM users WHERE email = $1', [email]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Create new user
  create: async (userData) => {
    try {
      const { name, email, password } = userData;
      const result = await query(
        'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING *',
        [name, email, password]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Update user
  update: async (id, userData) => {
    try {
      const { name, email } = userData;
      const result = await query(
        'UPDATE users SET name = $1, email = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
        [name, email, id]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  },

  // Delete user
  delete: async (id) => {
    try {
      const result = await query('DELETE FROM users WHERE id = $1 RETURNING *', [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }
};

module.exports = User;
