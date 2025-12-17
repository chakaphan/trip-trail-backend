const Memory = require('../models/Memory');

// Create new memory
exports.createMemory = async (req, res) => {
  
  try {
    const userId = req.user.id;
    const {
      park_name,
      start_date,
      end_date,
      duration_days,
      location_lat,
      location_lng,
      impression,
      tips,
      privacy_level,
      places,
      expenses
    } = req.body;

    // Validation
    if (!park_name || !start_date || !end_date || !duration_days) {
      console.log('Validation failed - missing required fields');
      return res.status(400).json({ 
        error: 'Missing required fields: park_name, start_date, end_date, duration_days' 
      });
    }

    // Calculate total expense
    let total_expense = 0;
    if (expenses && Array.isArray(expenses)) {
      total_expense = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);
    }

    const memoryData = {
      user_id: userId,
      park_name,
      start_date,
      end_date,
      duration_days,
      location_lat,
      location_lng,
      impression,
      tips,
      privacy_level,
      total_expense,
      places: places || [],
      expenses: expenses || []
    };

    const memory = await Memory.create(memoryData);
    
    const response = {
      message: 'Memory created successfully',
      memory
    };
    
    console.log('Sending response:', response);
    res.status(201).json(response);
  } catch (error) {
    console.error('Create memory error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ error: 'Failed to create memory' });
  }
};

// Get all memories for current user
exports.getMyMemories = async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit, offset, privacy_level } = req.query;

    const options = {
      limit: parseInt(limit) || 50,
      offset: parseInt(offset) || 0,
      privacyLevel: privacy_level
    };

    const memories = await Memory.findByUserId(userId, options);
    
    res.json({
      memories,
      count: memories.length
    });
  } catch (error) {
    console.error('Get my memories error:', error);
    res.status(500).json({ error: 'Failed to fetch memories' });
  }
};

// Get memory by ID (with full details)
exports.getMemoryById = async (req, res) => {
  try {
    const memoryId = req.params.id;
    const userId = req.user.id;

    const memory = await Memory.findById(memoryId, userId);

    if (!memory) {
      return res.status(404).json({ error: 'Memory not found' });
    }

    res.json({ memory });
  } catch (error) {
    console.error('Get memory error:', error);
    res.status(500).json({ error: 'Failed to fetch memory' });
  }
};

// Get public memories (for explore page)
exports.getPublicMemories = async (req, res) => {
  try {
    const { limit, offset, park_name } = req.query;

    const options = {
      limit: parseInt(limit) || 50,
      offset: parseInt(offset) || 0,
      parkName: park_name
    };

    const memories = await Memory.findPublic(options);
    
    res.json({
      memories,
      count: memories.length
    });
  } catch (error) {
    console.error('Get public memories error:', error);
    res.status(500).json({ error: 'Failed to fetch public memories' });
  }
};

// Update memory
exports.updateMemory = async (req, res) => {
  try {
    const memoryId = req.params.id;
    const userId = req.user.id;
    const updateData = req.body;

    // Recalculate total expense if expenses are updated
    if (updateData.expenses && Array.isArray(updateData.expenses)) {
      updateData.total_expense = updateData.expenses.reduce(
        (sum, exp) => sum + parseFloat(exp.amount || 0), 
        0
      );
    }

    const memory = await Memory.update(memoryId, userId, updateData);

    res.json({
      message: 'Memory updated successfully',
      memory
    });
  } catch (error) {
    console.error('Update memory error:', error);
    if (error.message === 'Memory not found or unauthorized') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to update memory' });
  }
};

// Delete memory
exports.deleteMemory = async (req, res) => {
  try {
    const memoryId = req.params.id;
    const userId = req.user.id;

    const memory = await Memory.delete(memoryId, userId);

    if (!memory) {
      return res.status(404).json({ error: 'Memory not found' });
    }

    res.json({ message: 'Memory deleted successfully' });
  } catch (error) {
    console.error('Delete memory error:', error);
    res.status(500).json({ error: 'Failed to delete memory' });
  }
};

// Upload photo to memory
exports.uploadPhoto = async (req, res) => {
  try {
    const memoryId = req.params.id;
    const userId = req.user.id;

    // Verify memory ownership
    const memory = await Memory.findById(memoryId, userId);
    if (!memory) {
      return res.status(404).json({ error: 'Memory not found' });
    }

    // Check if file is uploaded
    if (!req.file) {
      return res.status(400).json({ error: 'No image file uploaded' });
    }

    // Validate image type
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!allowedMimeTypes.includes(req.file.mimetype)) {
      return res.status(400).json({ error: 'Invalid file type. Only JPEG, PNG, and WebP are allowed' });
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (req.file.size > maxSize) {
      return res.status(400).json({ error: 'File size too large. Maximum 5MB allowed' });
    }

    const photoData = {
      file_name: req.file.originalname,
      mime_type: req.file.mimetype,
      file_size: req.file.size,
      image_data: req.file.buffer,
      sort_order: req.body.sort_order || 0
    };

    console.log('Uploading photo:', {
      memoryId,
      fileName: photoData.file_name,
      mimeType: photoData.mime_type,
      fileSize: photoData.file_size,
      sortOrder: photoData.sort_order,
      bufferLength: photoData.image_data?.length
    });

    const photo = await Memory.addPhoto(memoryId, photoData);
    console.log('Photo uploaded successfully:', photo);

    res.status(201).json({
      message: 'Photo uploaded successfully',
      photo
    });
  } catch (error) {
    console.error('Upload photo error:', error);
    res.status(500).json({ error: 'Failed to upload photo' });
  }
};

// Get photos for a memory (metadata only)
exports.getPhotos = async (req, res) => {
  try {
    const memoryId = req.params.id;
    const userId = req.user.id;

    // Verify memory access
    const memory = await Memory.findById(memoryId, userId);
    if (!memory) {
      return res.status(404).json({ error: 'Memory not found' });
    }

    const photos = await Memory.getPhotos(memoryId);

    res.json({ photos });
  } catch (error) {
    console.error('Get photos error:', error);
    res.status(500).json({ error: 'Failed to fetch photos' });
  }
};

// Get single photo with binary data
exports.getPhoto = async (req, res) => {
  try {
    const memoryId = req.params.id;
    const photoId = req.params.photoId;
    const userId = req.user.id;

    // Verify memory access
    const memory = await Memory.findById(memoryId, userId);
    if (!memory) {
      return res.status(404).json({ error: 'Memory not found' });
    }

    const photo = await Memory.getPhotoData(photoId, memoryId);

    if (!photo) {
      return res.status(404).json({ error: 'Photo not found' });
    }

    // Set content type and send binary data
    res.setHeader('Content-Type', photo.mime_type);
    res.setHeader('Content-Length', photo.file_size);
    res.send(photo.image_data);
  } catch (error) {
    console.error('Get photo error:', error);
    res.status(500).json({ error: 'Failed to fetch photo' });
  }
};

// Delete photo
exports.deletePhoto = async (req, res) => {
  try {
    const memoryId = req.params.id;
    const photoId = req.params.photoId;
    const userId = req.user.id;

    // Verify memory ownership
    const memory = await Memory.findById(memoryId, userId);
    if (!memory) {
      return res.status(404).json({ error: 'Memory not found' });
    }

    const photo = await Memory.deletePhoto(photoId, memoryId);

    if (!photo) {
      return res.status(404).json({ error: 'Photo not found' });
    }

    res.json({ message: 'Photo deleted successfully' });
  } catch (error) {
    console.error('Delete photo error:', error);
    res.status(500).json({ error: 'Failed to delete photo' });
  }
};

// Update photo sort order
exports.updatePhotoOrder = async (req, res) => {
  try {
    const memoryId = req.params.id;
    const photoId = req.params.photoId;
    const userId = req.user.id;
    const { sort_order } = req.body;

    if (sort_order === undefined) {
      return res.status(400).json({ error: 'sort_order is required' });
    }

    // Verify memory ownership
    const memory = await Memory.findById(memoryId, userId);
    if (!memory) {
      return res.status(404).json({ error: 'Memory not found' });
    }

    const photo = await Memory.updatePhotoOrder(photoId, memoryId, sort_order);

    if (!photo) {
      return res.status(404).json({ error: 'Photo not found' });
    }

    res.json({
      message: 'Photo order updated successfully',
      photo
    });
  } catch (error) {
    console.error('Update photo order error:', error);
    res.status(500).json({ error: 'Failed to update photo order' });
  }
};
