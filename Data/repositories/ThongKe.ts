import api from "../api/Api";

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data?: T;
}

export interface TopSanPham {
    sanPhamId: number | null;
    tenSanPham: string | null;
    soLuongBan: number;
    doanhThu: number;
}

export interface ThongKeOverview {
    tongSanPham: number;
    tongDonHang: number;
    tongDoanhThu: number;
    doanhThuThangNay: number;
    doanhThuThangTruoc: number;
    tangTruong: number;
    tongNguoiDung: number;
    donHangHomNay: number;
    donHangChoXuLy: number;
    donHangDangGiao: number;
    donHangDaGiao: number;
    topSanPham: TopSanPham[];
}

export interface DoanhThuThang {
    thang: string; // yyyy-MM
    doanhThu: number;
    soDonHang: number;
}

const normalizeResponse = <T>(json: any): ApiResponse<T> => {
    if (json?.Success !== undefined || json?.success !== undefined) {
        return {
            success: json.Success ?? json.success ?? true,
            message: json.Message ?? json.message ?? "",
            data: json.Data ?? json.data
        };
    }

    return {
        success: false,
        message: json?.Message ?? json?.message ?? "Dữ liệu trả về sai định dạng."
    };
};

export const layThongKeTongQuan = async (): Promise<ApiResponse<ThongKeOverview>> => {
    try {
        const res = await api.get("/api/ThongKe/Overview");
        return normalizeResponse<ThongKeOverview>(res.data);
    } catch (error: any) {
        return {
            success: false,
            message: error?.response?.data?.Message || error?.response?.data?.message || "Không thể lấy thống kê tổng quan."
        };
    }
};

export const layDoanhThuTheoThang = async (months: number = 6): Promise<ApiResponse<DoanhThuThang[]>> => {
    try {
        const res = await api.get(`/api/ThongKe/RevenueByMonth?months=${months}`);
        return normalizeResponse<DoanhThuThang[]>(res.data);
    } catch (error: any) {
        return {
            success: false,
            message: error?.response?.data?.Message || error?.response?.data?.message || "Không thể lấy thống kê doanh thu theo tháng.",
            data: []
        };
    }
};


