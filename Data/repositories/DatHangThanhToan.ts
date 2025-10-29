import api from "../api/Api";
// Kiểu dữ liệu yêu cầu khi gọi API đặt hàng
export interface DatHangRequest {
    taiKhoanId: number;
    diaChiGiao?: string;
    ghiChu?: string;
    payment: number; // 0: thanh toán khi nhận hàng, 1: thanh toán qua VNPAY
}

export interface DatHangResponse {
    success?: boolean;
    message: string;
    statusCode?: number;
    url: string; // link thanh toán VNPAY (nếu có)
    state?: string;
}

export interface ApiResponse {
    success: boolean;
    message: string;
    statusCode?: number;
}

export async function DatHang(data: DatHangRequest): Promise<DatHangResponse> {
    try {
        const res = await api.post<DatHangResponse>("/api/ThanhToan/ThanhToan/DatHang", data);
        return (await res).data;
    } catch (error) {
        console.error("Lỗi khi đặt hàng:", error);
        throw error;
    }
}