const Profile = require('../models/Profile');

// Get profile by user ID
const getProfileByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const profile = await Profile.findByUserId(userId);

    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    res.status(200).json({
      success: true,
      data: profile
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch profile',
      message: error.message
    });
  }
};

// Get current user's profile
const getMyProfile = async (req, res) => {
  try {
    // req.user is set by auth middleware
    const profile = await Profile.findByUserId(req.user.id);

    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    res.status(200).json({
      success: true,
      data: profile
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch profile',
      message: error.message
    });
  }
};

// Create profile
const createProfile = async (req, res) => {
  try {
    const { name, bio, location, website } = req.body;

    // Validate required fields
    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Name is required'
      });
    }

    // Create profile for authenticated user
    const profile = await Profile.create({
      user_id: req.user.id,
      name,
      bio,
      location,
      website
    });

    res.status(201).json({
      success: true,
      message: 'Profile created successfully',
      data: profile
    });
  } catch (error) {
    console.error('Error creating profile:', error);
    
    // Handle unique constraint violation
    if (error.code === '23505') {
      return res.status(400).json({
        success: false,
        error: 'Profile already exists for this user'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to create profile',
      message: error.message
    });
  }
};

// Update profile
const updateProfile = async (req, res) => {
  try {
    const { name, bio, location, website } = req.body;

    const profile = await Profile.update(req.user.id, {
      name,
      bio,
      location,
      website
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: profile
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update profile',
      message: error.message
    });
  }
};

// Create or update profile (upsert)
const upsertProfile = async (req, res) => {
  try {
    const { name, bio, location, website } = req.body;

    // Validate required fields
    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Name is required'
      });
    }

    const profile = await Profile.upsert(req.user.id, {
      name,
      bio,
      location,
      website
    });

    res.status(200).json({
      success: true,
      message: 'Profile saved successfully',
      data: profile
    });
  } catch (error) {
    console.error('Error saving profile:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to save profile',
      message: error.message
    });
  }
};

// Upload avatar
const uploadAvatar = async (req, res) => {
  try {
    // Check if file is uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No image file uploaded'
      });
    }

    // Validate image type
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!allowedMimeTypes.includes(req.file.mimetype)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid file type. Only JPEG, PNG, and WebP are allowed'
      });
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (req.file.size > maxSize) {
      return res.status(400).json({
        success: false,
        error: 'File size too large. Maximum 5MB allowed'
      });
    }

    const imageData = {
      file_name: req.file.originalname,
      mime_type: req.file.mimetype,
      file_size: req.file.size,
      image_data: req.file.buffer
    };

    const profile = await Profile.uploadAvatar(req.user.id, imageData);

    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found. Please create profile first.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Avatar uploaded successfully',
      data: profile
    });
  } catch (error) {
    console.error('Error uploading avatar:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to upload avatar',
      message: error.message
    });
  }
};

// Upload cover image
const uploadCover = async (req, res) => {
  try {
    // Check if file is uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No image file uploaded'
      });
    }

    // Validate image type
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!allowedMimeTypes.includes(req.file.mimetype)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid file type. Only JPEG, PNG, and WebP are allowed'
      });
    }

    // Validate file size (max 10MB for cover)
    const maxSize = 10 * 1024 * 1024;
    if (req.file.size > maxSize) {
      return res.status(400).json({
        success: false,
        error: 'File size too large. Maximum 10MB allowed'
      });
    }

    const imageData = {
      file_name: req.file.originalname,
      mime_type: req.file.mimetype,
      file_size: req.file.size,
      image_data: req.file.buffer
    };

    const profile = await Profile.uploadCover(req.user.id, imageData);

    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found. Please create profile first.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Cover image uploaded successfully',
      data: profile
    });
  } catch (error) {
    console.error('Error uploading cover:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to upload cover image',
      message: error.message
    });
  }
};

// Get avatar image
const getAvatar = async (req, res) => {
  try {
    const { userId } = req.params;
    const avatar = await Profile.getAvatar(userId);

    if (!avatar || !avatar.avatar_image_data) {
      return res.status(404).json({
        success: false,
        error: 'Avatar not found'
      });
    }

    res.setHeader('Content-Type', avatar.avatar_mime_type);
    res.setHeader('Content-Length', avatar.avatar_file_size);
    res.send(avatar.avatar_image_data);
  } catch (error) {
    console.error('Error fetching avatar:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch avatar'
    });
  }
};

// Get cover image
const getCover = async (req, res) => {
  try {
    const { userId } = req.params;
    const cover = await Profile.getCover(userId);

    if (!cover || !cover.cover_image_data) {
      return res.status(404).json({
        success: false,
        error: 'Cover image not found'
      });
    }

    res.setHeader('Content-Type', cover.cover_mime_type);
    res.setHeader('Content-Length', cover.cover_file_size);
    res.send(cover.cover_image_data);
  } catch (error) {
    console.error('Error fetching cover:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch cover image'
    });
  }
};

// Delete avatar
const deleteAvatar = async (req, res) => {
  try {
    const result = await Profile.deleteAvatar(req.user.id);

    if (!result) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Avatar deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting avatar:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete avatar'
    });
  }
};

// Delete cover
const deleteCover = async (req, res) => {
  try {
    const result = await Profile.deleteCover(req.user.id);

    if (!result) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Cover image deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting cover:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete cover image'
    });
  }
};

// Delete profile
const deleteProfile = async (req, res) => {
  try {
    const profile = await Profile.delete(req.user.id);

    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Profile deleted successfully',
      data: profile
    });
  } catch (error) {
    console.error('Error deleting profile:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete profile',
      message: error.message
    });
  }
};

// Get user stats
const getMyStats = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const stats = await Profile.getUserStats(userId);

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch stats',
      message: error.message
    });
  }
};

module.exports = {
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
};
