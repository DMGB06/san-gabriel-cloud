const router = require('express').Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { listPatients, addPatient, updatePatient } = require('../controllers/patients');

router.use(protect, authorize('admin'));
router.route('/').get(listPatients).post(addPatient);
router.put('/:id', updatePatient);

module.exports = router;
