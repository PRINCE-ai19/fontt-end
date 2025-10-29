import api from "../api/Api";

export interface KhachHang {
    hoTen: string;
    email: string;
    soDienThoai: string;
    diaChi?: string | null;
}

export interface SanPhamThanhToan {
    sanPhamId: number;
    tenSanPham: string;
    gia: number;
    soLuong: number;
    thanhTien: number;
    anhDaiDien: string;
}

export interface ApiResponse {
    success: boolean;
    message: string;
    tongTien: number;
    khachHang: KhachHang;
    data: SanPhamThanhToan[];
}


export async function XemThanhToan(taiKhoanId: number) {
    try {
        const res = await api.get<ApiResponse>(`/api/ThanhToan/ThanhToan/Xem/${taiKhoanId}`);
        return res.data;
    } catch (e) {
        console.error("lỗi khi lấy dữ liệu thanh toán:", e);
        throw e;
    }
}

