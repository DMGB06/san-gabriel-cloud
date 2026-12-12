const express = require('express');
const router = express.Router();
const {
  getDoctors,
  getDoctor,
  updateDoctor,
  createDoctor,
  getSpecialties,
  createSpecialty,
  getDepartments
} = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/departments/list', getDepartments);
router.route('/specialties').get(protect, getSpecialties).post(protect, authorize('admin'), createSpecialty);

router.route('/')
  .get(getDoctors)
  .post(protect, authorize('admin'), createDoctor);

router.route('/:id')
  .get(getDoctor)
  .put(protect, authorize('admin'), updateDoctor);

module.exports = router;
