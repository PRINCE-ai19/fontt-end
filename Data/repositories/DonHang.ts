import api from "../api/Api";

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data?: T;
}

export interface ChiTietDonHang {
    id: number;
    sanPhamId?: number;
    soLuong?: number;
    donGia?: number;
    sanPham?: {
        id: number;
        tenSanPham: string;
        thuongHieu?: string;
        gia: number;
        hinhAnhDaiDien?: string;
    };
}

export interface DonHang {
    id: number;
    ngayDat?: string;
    tongTien?: number;
    trangThai?: string;
    diaChiGiao?: string;
    ghiChu?: string;
    phuongThucThanhToan?: boolean;
    chiTietDonHangs?: ChiTietDonHang[];
}

/**
 * Lấy danh sách đơn hàng của user
 */
export const layDonHangTheoTaiKhoan = async (taiKhoanId: number): Promise<ApiResponse<DonHang[]>> => {
    try {
        console.log("Calling API: /api/DonHang/TaiKhoan/" + taiKhoanId);
        const res = await api.get(`/api/DonHang/TaiKhoan/${taiKhoanId}`);
        console.log("API Response:", res.status, res.data);
        const json = res.data;

        if (json?.Success !== undefined || json?.success) {
            return {
                success: json.Success ?? json.success ?? true,
                message: json.Message ?? json.message ?? "",
                data: json.Data ?? json.data ?? [],
            };
        }

        return {
            success: false,
            message: json?.Message ?? json?.message ?? "Dữ liệu trả về sai định dạng.",
            data: [],
        };
    } catch (error: any) {
        console.error("Lỗi khi lấy danh sách đơn hàng:", error);
        return {
            success: false,
            message: error.response?.data?.Message || error.response?.data?.message || "Không thể lấy danh sách đơn hàng.",
            data: [],
        };
    }
};

/**
 * Lấy chi tiết đơn hàng theo ID
 */
export const layChiTietDonHang = async (donHangId: number): Promise<ApiResponse<DonHang>> => {
    try {
        const res = await api.get(`/api/DonHang/Detail/${donHangId}`);
        const json = res.data;

        if (json?.Success !== undefined || json?.success) {
            return {
                success: json.Success ?? json.success ?? true,
                message: json.Message ?? json.message ?? "",
                data: json.Data ?? json.data,
            };
        }

        return {
            success: false,
            message: json?.Message ?? json?.message ?? "Dữ liệu trả về sai định dạng.",
        };
    } catch (error: any) {
        console.error("Lỗi khi lấy chi tiết đơn hàng:", error);
        return {
            success: false,
            message: error.response?.data?.Message || error.response?.data?.message || "Không thể lấy chi tiết đơn hàng.",
        };
    }
};

