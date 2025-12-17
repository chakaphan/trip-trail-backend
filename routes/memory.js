const express = require('express');
const router = express.Router();
const multer = require('multer');
const memoryController = require('../controllers/memoryController');
const timelineController = require('../controllers/timelineController');
const { authenticateToken, authenticateTokenFromQuery } = require('../middleware/auth');

// Configure multer for memory storage (store in buffer for database)
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Photo display route (must be before authenticateToken middleware) - supports token in query
router.get('/:id/photos/:photoId', authenticateTokenFromQuery, memoryController.getPhoto);

// Timeline photo display route (must be before authenticateToken middleware) - supports token in query
router.get('/:id/timelines/:timelineId/photos/:photoId', authenticateTokenFromQuery, timelineController.getTimelinePhoto);

// All other routes require authentication via header
router.use(authenticateToken);

// Memory CRUD routes
router.post('/', memoryController.createMemory);
router.get('/my-memories', memoryController.getMyMemories);
router.get('/public', memoryController.getPublicMemories);
router.get('/:id', memoryController.getMemoryById);
router.put('/:id', memoryController.updateMemory);
router.delete('/:id', memoryController.deleteMemory);

// Other photo routes
router.post('/:id/photos', upload.single('image'), memoryController.uploadPhoto);
router.get('/:id/photos', memoryController.getPhotos);
router.delete('/:id/photos/:photoId', memoryController.deletePhoto);
router.patch('/:id/photos/:photoId/order', memoryController.updatePhotoOrder);

// Timeline routes
router.post('/:id/timelines', timelineController.createTimeline);
router.get('/:id/timelines', timelineController.getTimelines);
router.put('/:id/timelines/:timelineId', timelineController.updateTimeline);
router.delete('/:id/timelines/:timelineId', timelineController.deleteTimeline);

// Timeline photo routes
router.post('/:id/timelines/:timelineId/photos', upload.single('image'), timelineController.uploadTimelinePhoto);
router.delete('/:id/timelines/:timelineId/photos/:photoId', timelineController.deleteTimelinePhoto);

module.exports = router;
