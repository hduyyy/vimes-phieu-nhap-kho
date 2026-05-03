const express = require('express');
const router = express.Router();
const PhieuNhapController = require('../controllers/phieuNhapController');

router.post('/', PhieuNhapController.create);
router.get('/', PhieuNhapController.getAll);
router.get('/:id', PhieuNhapController.getById);

module.exports = router;
