const PhieuNhap = require('../models/PhieuNhap');

class PhieuNhapController {
    static async create(req, res) {
        try {
            const { phieuNhap, chiTiet } = req.body;
            
            // Validate
            if (!phieuNhap || !chiTiet || !Array.isArray(chiTiet) || chiTiet.length === 0) {
                return res.status(400).json({ success: false, message: 'Dữ liệu không hợp lệ' });
            }
            
            // Kiem tra so phieu trung
            const existing = await PhieuNhap.findBySoPhieu(phieuNhap.soPhieu);
            if (existing) {
                return res.status(400).json({ success: false, message: 'Số phiếu đã tồn tại' });
            }
            
            const result = await PhieuNhap.create(phieuNhap, chiTiet);
            res.status(201).json({ success: true, message: 'Tạo phiếu nhập thành công', data: result });
        } catch (error) {
            console.error('Lỗi:', error);
            res.status(500).json({ success: false, message: 'Lỗi server: ' + error.message });
        }
    }
    
    static async getById(req, res) {
        try {
            const phieuNhap = await PhieuNhap.findById(req.params.id);
            if (!phieuNhap) {
                return res.status(404).json({ success: false, message: 'Không tìm thấy phiếu nhập' });
            }
            res.json({ success: true, data: phieuNhap });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Lỗi server: ' + error.message });
        }
    }
    
    static async getAll(req, res) {
        try {
            const limit = parseInt(req.query.limit) || 50;
            const offset = parseInt(req.query.offset) || 0;
            const data = await PhieuNhap.findAll(limit, offset);
            res.json({ success: true, data });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Lỗi server: ' + error.message });
        }
    }
}

module.exports = PhieuNhapController;
