const router = require('express').Router();
const c = require('../controllers/advancedController');

router.get('/search', c.search);
router.get('/notifications', c.notifications);
router.get('/projects/:projectId/comments', c.getComments);
router.post('/projects/:projectId/comments', c.addComment);
router.get('/settings', c.getSettings);
router.put('/settings', c.saveSettings);
router.put('/profile', c.updateProfile);
router.put('/password', c.changePassword);
router.patch('/tasks/:id/status', c.patchTaskStatus);

module.exports = router;