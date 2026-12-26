const router = require('express').Router();
const controller = require('../controllers/teamController');

router.get('/', controller.getMembers);
router.post('/', controller.createMember);
router.put('/:id', controller.updateMember);
router.delete('/:id', controller.deleteMember);

module.exports = router;