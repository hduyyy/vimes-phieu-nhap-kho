let rowCounter = 0;

document.addEventListener('DOMContentLoaded', function() {
    const now = new Date();
    document.getElementById('ngayNhap').valueAsDate = now;
    
    addRow();
    
    document.getElementById('addRowBtn').addEventListener('click', addRow);
    document.getElementById('resetBtn').addEventListener('click', resetForm);
    document.getElementById('phieuNhapForm').addEventListener('submit', handleSubmit);
});

function addRow() {
    rowCounter++;
    const tbody = document.getElementById('chiTietBody');
    const row = document.createElement('tr');
    
    row.innerHTML = `
        <td>${rowCounter}</td>
        <td><input type="text" name="maHang" required></td>
        <td><input type="text" name="tenHang" required></td>
        <td><input type="text" name="donVi" required></td>
        <td><input type="number" name="soLuongChungTu" min="1" value="1" required></td>
        <td><input type="number" name="soLuongThucNhap" min="0" value="1" required></td>
        <td><input type="number" name="donGia" min="0" step="0.01" value="0" required></td>
        <td class="thanhTien">0</td>
        <td><button type="button" class="btn btn-danger" onclick="deleteRow(this)">Xóa</button></td>
    `;
    
    tbody.appendChild(row);
    
    row.querySelector('input[name="soLuongThucNhap"]').addEventListener('input', () => calculateRowTotal(row));
    row.querySelector('input[name="donGia"]').addEventListener('input', () => calculateRowTotal(row));
}

function deleteRow(button) {
    button.closest('tr').remove();
    updateSTT();
    calculateTotal();
}

function updateSTT() {
    document.querySelectorAll('#chiTietBody tr').forEach((row, index) => {
        row.querySelector('td:first-child').textContent = index + 1;
    });
    rowCounter = document.querySelectorAll('#chiTietBody tr').length;
}

function calculateRowTotal(row) {
    const soLuong = parseFloat(row.querySelector('input[name="soLuongThucNhap"]').value) || 0;
    const donGia = parseFloat(row.querySelector('input[name="donGia"]').value) || 0;
    row.querySelector('.thanhTien').textContent = (soLuong * donGia).toLocaleString('vi-VN') + ' ₫';
    calculateTotal();
}

function calculateTotal() {
    let total = 0;
    document.querySelectorAll('#chiTietBody tr').forEach(row => {
        const soLuong = parseFloat(row.querySelector('input[name="soLuongThucNhap"]').value) || 0;
        const donGia = parseFloat(row.querySelector('input[name="donGia"]').value) || 0;
        total += soLuong * donGia;
    });
    document.getElementById('tongTien').textContent = total.toLocaleString('vi-VN') + ' ₫';
}

async function handleSubmit(e) {
    e.preventDefault();
    
    const phieuNhap = {
        soPhieu: document.getElementById('soPhieu').value.trim(),
        ngayNhap: document.getElementById('ngayNhap').value,
        donVi: document.getElementById('donVi').value.trim() || null,
        boPhan: document.getElementById('boPhan').value.trim() || null,
        nhaCungCap: document.getElementById('nhaCungCap').value.trim(),
        nguoiGiao: document.getElementById('nguoiGiao').value.trim() || null,
        nguoiLapPhieu: document.getElementById('nguoiLapPhieu').value.trim(),
        ghiChu: document.getElementById('ghiChu').value.trim() || null
    };
    
    const chiTiet = [];
    document.querySelectorAll('#chiTietBody tr').forEach((row, index) => {
        chiTiet.push({
            stt: index + 1,
            maHang: row.querySelector('input[name="maHang"]').value.trim(),
            tenHang: row.querySelector('input[name="tenHang"]').value.trim(),
            donVi: row.querySelector('input[name="donVi"]').value.trim(),
            soLuongChungTu: parseInt(row.querySelector('input[name="soLuongChungTu"]').value),
            soLuongThucNhap: parseInt(row.querySelector('input[name="soLuongThucNhap"]').value),
            donGia: parseFloat(row.querySelector('input[name="donGia"]').value)
        });
    });
    
    if (chiTiet.length === 0) {
        return showNotification('Vui lòng thêm ít nhất một mặt hàng', 'error');
    }
    
    try {
        const response = await fetch('/api/phieu-nhap', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phieuNhap, chiTiet })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('Lưu phiếu nhập thành công!', 'success');
            setTimeout(resetForm, 1500);
        } else {
            showNotification(result.message || 'Có lỗi xảy ra', 'error');
        }
    } catch (error) {
        showNotification('Không thể kết nối đến server', 'error');
    }
}

function showNotification(message, type) {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    setTimeout(() => notification.classList.remove('show'), 3000);
}

function resetForm() {
    document.getElementById('phieuNhapForm').reset();
    const now = new Date();
    document.getElementById('ngayNhap').valueAsDate = now;
    document.getElementById('chiTietBody').innerHTML = '';
    rowCounter = 0;
    addRow();
    calculateTotal();
}
