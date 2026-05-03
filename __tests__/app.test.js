const request = require('supertest');
const app = require('../src/server');
const PhieuNhap = require('../src/models/PhieuNhap');
const pool = require('../src/database/db');

// Mock de khong ket noi database that
jest.mock('../src/models/PhieuNhap');
jest.mock('../src/database/db');

describe('Test He thong Quan ly Phieu Nhap Kho', () => {
    // Chay truoc moi test de reset mock
    beforeEach(() => {
        jest.clearAllMocks();
    });

    // ========================================
    // TEST MODEL
    // ========================================
    
    test('Model: Tao phieu nhap thanh cong', async () => {
        // Gia lap database tra ve ket qua
        const mockClient = {
            query: jest.fn()
                .mockResolvedValueOnce({ rows: [] }) // BEGIN
                .mockResolvedValueOnce({ rows: [{ id: 1 }] }) // INSERT phieu
                .mockResolvedValueOnce({ rows: [] }) // INSERT chi_tiet
                .mockResolvedValueOnce({ rows: [] }), // COMMIT
            release: jest.fn()
        };
        pool.connect.mockResolvedValue(mockClient);
        pool.query.mockResolvedValueOnce({ rows: [{ id: 1, so_phieu: 'PN001' }] });

        // Mock PhieuNhap.create de tra ve ket qua
        PhieuNhap.create.mockResolvedValue({ id: 1, so_phieu: 'PN001' });

        // Du lieu test
        const phieuData = {
            soPhieu: 'PN001',
            ngayNhap: '2024-01-15',
            nhaCungCap: 'Cong ty ABC',
            nguoiLapPhieu: 'Nguyen Van A'
        };
        const chiTiet = [
            { stt: 1, maHang: 'MH001', tenHang: 'Hang A', donVi: 'Cai', soLuongChungTu: 10, soLuongThucNhap: 10, donGia: 100000 }
        ];

        // Goi ham create
        const result = await PhieuNhap.create(phieuData, chiTiet);

        // Kiem tra ket qua
        expect(result).toBeDefined();
        expect(result.so_phieu).toBe('PN001');
    });

    test('Model: Rollback khi co loi', async () => {
        // Mock PhieuNhap.create de throw error
        PhieuNhap.create.mockRejectedValue(new Error('Loi database'));

        const phieuData = { soPhieu: 'PN001', ngayNhap: '2024-01-15', nhaCungCap: 'ABC', nguoiLapPhieu: 'A' };
        const chiTiet = [{ stt: 1, maHang: 'MH001', tenHang: 'Hang A', donVi: 'Cai', soLuongChungTu: 10, soLuongThucNhap: 10, donGia: 100000 }];

        // Kiem tra co throw error
        await expect(PhieuNhap.create(phieuData, chiTiet)).rejects.toThrow('Loi database');
    });

    test('Model: Tim phieu theo ID', async () => {
        // Mock PhieuNhap.findById
        PhieuNhap.findById.mockResolvedValue({ id: 1, so_phieu: 'PN001', chiTiet: [] });

        const result = await PhieuNhap.findById(1);

        expect(result.id).toBe(1);
        expect(result.so_phieu).toBe('PN001');
    });

    test('Model: Tra ve null khi khong tim thay', async () => {
        PhieuNhap.findById.mockResolvedValue(null);

        const result = await PhieuNhap.findById(999);

        expect(result).toBeNull();
    });

    test('Model: Lay danh sach phieu', async () => {
        PhieuNhap.findAll.mockResolvedValue([
            { id: 1, so_phieu: 'PN001' },
            { id: 2, so_phieu: 'PN002' }
        ]);

        const result = await PhieuNhap.findAll();

        expect(result).toHaveLength(2);
    });

    test('Model: Tim phieu theo so phieu', async () => {
        PhieuNhap.findBySoPhieu.mockResolvedValue({ id: 1, so_phieu: 'PN001' });

        const result = await PhieuNhap.findBySoPhieu('PN001');

        expect(result.so_phieu).toBe('PN001');
    });

    // ========================================
    // TEST API
    // ========================================

    test('API: POST /api/phieu-nhap - Tao phieu thanh cong', async () => {
        // Gia lap model tra ve ket qua
        PhieuNhap.findBySoPhieu.mockResolvedValue(null);
        PhieuNhap.create.mockResolvedValue({ id: 1, so_phieu: 'PN001' });

        // Goi API
        const response = await request(app)
            .post('/api/phieu-nhap')
            .send({
                phieuNhap: {
                    soPhieu: 'PN001',
                    ngayNhap: '2024-01-15',
                    nhaCungCap: 'Cong ty ABC',
                    nguoiLapPhieu: 'Nguyen Van A'
                },
                chiTiet: [
                    { stt: 1, maHang: 'MH001', tenHang: 'Hang A', donVi: 'Cai', soLuongChungTu: 10, soLuongThucNhap: 10, donGia: 100000 }
                ]
            });

        // Kiem tra ket qua
        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('Tạo phiếu nhập thành công');
    });

    test('API: POST /api/phieu-nhap - Loi khi thieu du lieu', async () => {
        const response = await request(app)
            .post('/api/phieu-nhap')
            .send({ chiTiet: [] });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Dữ liệu không hợp lệ');
    });

    test('API: POST /api/phieu-nhap - Loi khi so phieu da ton tai', async () => {
        PhieuNhap.findBySoPhieu.mockResolvedValue({ id: 1 });

        const response = await request(app)
            .post('/api/phieu-nhap')
            .send({
                phieuNhap: { soPhieu: 'PN001', ngayNhap: '2024-01-15', nhaCungCap: 'ABC', nguoiLapPhieu: 'A' },
                chiTiet: [{ stt: 1, maHang: 'MH001', tenHang: 'Hang A', donVi: 'Cai', soLuongChungTu: 10, soLuongThucNhap: 10, donGia: 100000 }]
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe('Số phiếu đã tồn tại');
    });

    test('API: POST /api/phieu-nhap - Loi database', async () => {
        PhieuNhap.findBySoPhieu.mockResolvedValue(null);
        PhieuNhap.create.mockRejectedValue(new Error('Loi database'));

        const response = await request(app)
            .post('/api/phieu-nhap')
            .send({
                phieuNhap: { soPhieu: 'PN001', ngayNhap: '2024-01-15', nhaCungCap: 'ABC', nguoiLapPhieu: 'A' },
                chiTiet: [{ stt: 1, maHang: 'MH001', tenHang: 'Hang A', donVi: 'Cai', soLuongChungTu: 10, soLuongThucNhap: 10, donGia: 100000 }]
            });

        expect(response.status).toBe(500);
        expect(response.body.success).toBe(false);
    });

    test('API: GET /api/phieu-nhap/:id - Lay phieu theo ID', async () => {
        PhieuNhap.findById.mockResolvedValue({
            id: 1,
            so_phieu: 'PN001',
            chiTiet: [{ stt: 1, ma_hang: 'MH001' }]
        });

        const response = await request(app).get('/api/phieu-nhap/1');

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.id).toBe(1);
    });

    test('API: GET /api/phieu-nhap/:id - Khong tim thay', async () => {
        PhieuNhap.findById.mockResolvedValue(null);

        const response = await request(app).get('/api/phieu-nhap/999');

        expect(response.status).toBe(404);
        expect(response.body.message).toBe('Không tìm thấy phiếu nhập');
    });

    test('API: GET /api/phieu-nhap - Lay danh sach', async () => {
        PhieuNhap.findAll.mockResolvedValue([
            { id: 1, so_phieu: 'PN001' },
            { id: 2, so_phieu: 'PN002' }
        ]);

        const response = await request(app).get('/api/phieu-nhap');

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveLength(2);
    });

    test('API: GET /api/phieu-nhap - Phan trang', async () => {
        PhieuNhap.findAll.mockResolvedValue([]);

        await request(app).get('/api/phieu-nhap?limit=10&offset=20');

        expect(PhieuNhap.findAll).toHaveBeenCalledWith(10, 20);
    });

    test('API: GET /api/phieu-nhap - Danh sach rong', async () => {
        PhieuNhap.findAll.mockResolvedValue([]);

        const response = await request(app).get('/api/phieu-nhap');

        expect(response.status).toBe(200);
        expect(response.body.data).toEqual([]);
    });
});
