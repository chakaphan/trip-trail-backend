const { pool } = require('../config/database');

// Get all timelines for a memory
const getTimelines = async (req, res) => {
  try {
    const { id: memoryId } = req.params;

    // Get timelines with photos
    const timelinesQuery = `
      SELECT 
        t.*,
        json_agg(
          json_build_object(
            'id', p.id,
            'timeline_id', p.timeline_id,
            'file_name', p.file_name,
            'mime_type', p.mime_type,
            'file_size', p.file_size,
            'sort_order', p.sort_order,
            'created_at', p.created_at
          ) ORDER BY p.sort_order
        ) FILTER (WHERE p.id IS NOT NULL) as photos
      FROM memory_timelines t
      LEFT JOIN memory_timeline_photos p ON t.id = p.timeline_id
      WHERE t.memory_id = $1
      GROUP BY t.id
      ORDER BY t.created_at
    `;

    const result = await pool.query(timelinesQuery, [memoryId]);

    res.status(200).json({
      success: true,
      timelines: result.rows,
    });
  } catch (error) {
    console.error('Error fetching timelines:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch timelines',
    });
  }
};

// Create new timeline
const createTimeline = async (req, res) => {
  try {
    const { id: memoryId } = req.params;
    const { time_label, title, description, location_name, location_lat, location_lng } = req.body;

    // Validate required fields
    if (!time_label || !title || !description) {
      return res.status(400).json({
        success: false,
        error: 'Time label, title, and description are required',
      });
    }

    const query = `
      INSERT INTO memory_timelines 
        (memory_id, time_label, title, description, location_name, location_lat, location_lng)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const values = [
      memoryId,
      time_label,
      title,
      description,
      location_name || null,
      location_lat || null,
      location_lng || null,
    ];

    const result = await pool.query(query, values);

    res.status(201).json({
      success: true,
      message: 'Timeline created successfully',
      timeline: result.rows[0],
    });
  } catch (error) {
    console.error('Error creating timeline:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create timeline',
    });
  }
};

// Update timeline
const updateTimeline = async (req, res) => {
  try {
    const { id: memoryId, timelineId } = req.params;
    const { time_label, title, description, location_name, location_lat, location_lng } = req.body;

    const query = `
      UPDATE memory_timelines
      SET 
        time_label = COALESCE($1, time_label),
        title = COALESCE($2, title),
        description = COALESCE($3, description),
        location_name = COALESCE($4, location_name),
        location_lat = COALESCE($5, location_lat),
        location_lng = COALESCE($6, location_lng),
        updated_at = NOW()
      WHERE id = $7 AND memory_id = $8
      RETURNING *
    `;

    const values = [
      time_label,
      title,
      description,
      location_name,
      location_lat,
      location_lng,
      timelineId,
      memoryId,
    ];

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Timeline not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Timeline updated successfully',
      timeline: result.rows[0],
    });
  } catch (error) {
    console.error('Error updating timeline:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update timeline',
    });
  }
};

// Delete timeline
const deleteTimeline = async (req, res) => {
  try {
    const { id: memoryId, timelineId } = req.params;

    const query = `
      DELETE FROM memory_timelines
      WHERE id = $1 AND memory_id = $2
      RETURNING *
    `;

    const result = await pool.query(query, [timelineId, memoryId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Timeline not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Timeline deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting timeline:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete timeline',
    });
  }
};

// Upload photo to timeline
const uploadTimelinePhoto = async (req, res) => {
  try {
    const { id: memoryId, timelineId } = req.params;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No image file provided',
      });
    }

    const { originalname, mimetype, size, buffer } = req.file;
    const sortOrder = req.body.sort_order || 0;

    const query = `
      INSERT INTO memory_timeline_photos 
        (timeline_id, file_name, mime_type, file_size, image_data, sort_order)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, timeline_id, file_name, mime_type, file_size, sort_order, created_at
    `;

    const values = [timelineId, originalname, mimetype, size, buffer, sortOrder];

    const result = await pool.query(query, values);

    res.status(201).json({
      success: true,
      message: 'Photo uploaded successfully',
      photo: result.rows[0],
    });
  } catch (error) {
    console.error('Error uploading timeline photo:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to upload photo',
    });
  }
};

// Get timeline photo
const getTimelinePhoto = async (req, res) => {
  try {
    const { id: memoryId, timelineId, photoId } = req.params;

    const query = `
      SELECT image_data, mime_type, file_name
      FROM memory_timeline_photos
      WHERE id = $1 AND timeline_id = $2
    `;

    const result = await pool.query(query, [photoId, timelineId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Photo not found',
      });
    }

    const { image_data, mime_type, file_name } = result.rows[0];

    res.set({
      'Content-Type': mime_type,
      'Content-Disposition': `inline; filename="${file_name}"`,
    });

    res.send(image_data);
  } catch (error) {
    console.error('Error fetching timeline photo:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch photo',
    });
  }
};

// Delete timeline photo
const deleteTimelinePhoto = async (req, res) => {
  try {
    const { id: memoryId, timelineId, photoId } = req.params;

    const query = `
      DELETE FROM memory_timeline_photos
      WHERE id = $1 AND timeline_id = $2
      RETURNING *
    `;

    const result = await pool.query(query, [photoId, timelineId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Photo not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Photo deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting timeline photo:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete photo',
    });
  }
};

module.exports = {
  getTimelines,
  createTimeline,
  updateTimeline,
  deleteTimeline,
  uploadTimelinePhoto,
  getTimelinePhoto,
  deleteTimelinePhoto,
};
