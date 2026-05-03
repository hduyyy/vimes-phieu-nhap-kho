-- Bang phieu nhap kho
CREATE TABLE IF NOT EXISTS phieu_nhap (
    id SERIAL PRIMARY KEY,
    so_phieu VARCHAR(50) UNIQUE NOT NULL,
    ngay_nhap DATE NOT NULL,
    ngay_tao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    don_vi VARCHAR(255),
    bo_phan VARCHAR(255),
    nha_cung_cap VARCHAR(255) NOT NULL,
    nguoi_giao VARCHAR(100),
    nguoi_lap_phieu VARCHAR(100) NOT NULL,
    ghi_chu TEXT,
    tong_tien DECIMAL(15, 2) DEFAULT 0
);

-- Bang chi tiet phieu nhap kho
CREATE TABLE IF NOT EXISTS chi_tiet_phieu_nhap (
    id SERIAL PRIMARY KEY,
    phieu_nhap_id INTEGER NOT NULL REFERENCES phieu_nhap(id) ON DELETE CASCADE,
    stt INTEGER NOT NULL,
    ma_hang VARCHAR(100) NOT NULL,
    ten_hang VARCHAR(255) NOT NULL,
    don_vi VARCHAR(50) NOT NULL,
    so_luong_chung_tu INTEGER NOT NULL CHECK (so_luong_chung_tu > 0),
    so_luong_thuc_nhap INTEGER NOT NULL CHECK (so_luong_thuc_nhap >= 0),
    don_gia DECIMAL(15, 2) NOT NULL CHECK (don_gia >= 0),
    thanh_tien DECIMAL(15, 2) GENERATED ALWAYS AS (so_luong_thuc_nhap * don_gia) STORED
);

-- Index
CREATE INDEX IF NOT EXISTS idx_phieu_nhap_so_phieu ON phieu_nhap(so_phieu);
CREATE INDEX IF NOT EXISTS idx_chi_tiet_phieu_nhap_id ON chi_tiet_phieu_nhap(phieu_nhap_id);

CREATE OR REPLACE FUNCTION update_tong_tien()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE phieu_nhap
    SET tong_tien = (
        SELECT COALESCE(SUM(thanh_tien), 0)
        FROM chi_tiet_phieu_nhap
        WHERE phieu_nhap_id = COALESCE(NEW.phieu_nhap_id, OLD.phieu_nhap_id)
    )
    WHERE id = COALESCE(NEW.phieu_nhap_id, OLD.phieu_nhap_id);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_tong_tien ON chi_tiet_phieu_nhap;
CREATE TRIGGER trigger_update_tong_tien
AFTER INSERT OR UPDATE OR DELETE ON chi_tiet_phieu_nhap
FOR EACH ROW
EXECUTE FUNCTION update_tong_tien();
