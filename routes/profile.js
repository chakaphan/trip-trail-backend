const express = require('express');
const router = express.Router();
const multer = require('multer');
const {
  getProfileByUserId,
  getMyProfile,
  createProfile,
  updateProfile,
  upsertProfile,
  deleteProfile,
  uploadAvatar,
  uploadCover,
  getAvatar,
  getCover,
  deleteAvatar,
  deleteCover,
  getMyStats
} = require('../controllers/profileController');
const { authenticateToken } = require('../middleware/auth');

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// GET /api/profile/me - Get current user's profile (protected)
router.get('/me', authenticateToken, getMyProfile);

// GET /api/profile/user/:userId - Get profile by user ID
router.get('/user/:userId', getProfileByUserId);

// Image retrieval routes (public access to view avatars/covers)
router.get('/user/:userId/avatar', getAvatar);
router.get('/user/:userId/cover', getCover);

// POST /api/profile - Create profile (protected)
router.post('/', authenticateToken, createProfile);

// PUT /api/profile - Update profile (protected)
router.put('/', authenticateToken, updateProfile);

// PUT /api/profile/upsert - Create or update profile (protected)
router.put('/upsert', authenticateToken, upsertProfile);

// Image upload routes (protected)
router.post('/avatar', authenticateToken, upload.single('avatar'), uploadAvatar);
router.post('/cover', authenticateToken, upload.single('cover'), uploadCover);

// Image deletion routes (protected)
router.delete('/avatar', authenticateToken, deleteAvatar);
router.delete('/cover', authenticateToken, deleteCover);

// GET /api/profile/stats - Get user stats (protected)
router.get('/stats', authenticateToken, getMyStats);

// DELETE /api/profile - Delete profile (protected)
router.delete('/', authenticateToken, deleteProfile);

module.exports = router;
