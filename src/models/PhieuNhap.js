const pool = require('../database/db');

class PhieuNhap {
    static async create(phieuData, chiTietList) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            
            // Tao phieu nhap (ngay_tao tu dong tu database)
            const phieuResult = await client.query(
                `INSERT INTO phieu_nhap (so_phieu, ngay_nhap, don_vi, bo_phan, 
                 nha_cung_cap, nguoi_giao, nguoi_lap_phieu, ghi_chu)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
                [phieuData.soPhieu, phieuData.ngayNhap,
                 phieuData.donVi, phieuData.boPhan, phieuData.nhaCungCap,
                 phieuData.nguoiGiao, phieuData.nguoiLapPhieu, phieuData.ghiChu]
            );
            
            const phieuNhapId = phieuResult.rows[0].id;
            
            // Tao chi tiet
            for (const ct of chiTietList) {
                await client.query(
                    `INSERT INTO chi_tiet_phieu_nhap 
                     (phieu_nhap_id, stt, ma_hang, ten_hang, don_vi, so_luong_chung_tu, so_luong_thuc_nhap, don_gia)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
                    [phieuNhapId, ct.stt, ct.maHang, ct.tenHang, ct.donVi, 
                     ct.soLuongChungTu, ct.soLuongThucNhap, ct.donGia]
                );
            }
            
            await client.query('COMMIT');
            return await this.findById(phieuNhapId);
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }
    
    static async findById(id) {
        const phieu = await pool.query('SELECT * FROM phieu_nhap WHERE id = $1', [id]);
        if (phieu.rows.length === 0) return null;
        
        const chiTiet = await pool.query(
            'SELECT * FROM chi_tiet_phieu_nhap WHERE phieu_nhap_id = $1 ORDER BY stt',
            [id]
        );
        
        return { ...phieu.rows[0], chiTiet: chiTiet.rows };
    }
    
    static async findAll(limit = 50, offset = 0) {
        const result = await pool.query(
            'SELECT * FROM phieu_nhap ORDER BY ngay_nhap DESC LIMIT $1 OFFSET $2',
            [limit, offset]
        );
        return result.rows;
    }
    
    static async findBySoPhieu(soPhieu) {
        const result = await pool.query('SELECT * FROM phieu_nhap WHERE so_phieu = $1', [soPhieu]);
        return result.rows[0] || null;
    }
}

module.exports = PhieuNhap;
