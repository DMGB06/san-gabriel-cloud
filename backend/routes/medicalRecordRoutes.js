const router = require('express').Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { createMedicalRecord, getMedicalRecords, getMedicalRecord, updateMedicalRecord, findRecord } = require('../controllers/medicalRecordController');
const { handle, id } = require('../utils/http');
const { recordSnapshot } = require('../utils/blobStorage');

router.use(protect, authorize('doctor','patient'));
router.route('/').get(getMedicalRecords).post(authorize('doctor'), createMedicalRecord);
router.route('/:id').get(getMedicalRecord).put(authorize('doctor'), updateMedicalRecord);
router.route('/:id/document')
  .put(authorize('doctor'), handle(async (req, res) => {
    const record = await findRecord(id(req.params.id), req.user);
    await recordSnapshot('PUT', record.id, record);
    res.status(204).end();
  }))
  .get(handle(async (req, res) => {
    const record = await findRecord(id(req.params.id), req.user);
    const snapshot = await recordSnapshot('GET', record.id);
    res.attachment(`atencion-${record.id}.json`).type('application/json').send(snapshot);
  }));

module.exports = router;
