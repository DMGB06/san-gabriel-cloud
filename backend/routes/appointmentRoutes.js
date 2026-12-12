const router = require('express').Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { createAppointment, getAppointments, getAppointment, updateAppointment } = require('../controllers/appointmentController');

router.use(protect);
router.route('/').get(getAppointments).post(authorize('patient','admin'), createAppointment);
router.route('/:id').get(getAppointment).put(updateAppointment);

module.exports = router;
