import api from "../api/Api";

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data?: T;
}

export interface PhieuGiamGia {
    id: number;
    maPhieu: string;
    moTa?: string;
    giaTriGiam: number;
    kieuGiam: string; // "PhanTram" hoặc "SoTien"
    ngayBatDau: string;
    ngayKetThuc: string;
    soLuong: number;
    trangThai: boolean;
}

export interface TaiKhoanPhieuGiamGia {
    id: number;
    taiKhoanId: number;
    phieuGiamGiaId: number;
    ngayNhan: string;
    daSuDung?: boolean;
    ngaySuDung?: string;
    phieuGiamGia: PhieuGiamGia;
}

/**
 * Lấy tất cả phiếu giảm giá có sẵn (đang hoạt động)
 */
export const layPhieuGiamGiaCoSan = async (): Promise<ApiResponse<PhieuGiamGia[]>> => {
    try {
        const res = await api.get(`/api/PhieuGiamGia/GetAvailable`);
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
        console.error("Lỗi khi lấy phiếu giảm giá:", error);
        return {
            success: false,
            message: error.response?.data?.Message || error.response?.data?.message || "Không thể lấy phiếu giảm giá.",
        };
    }
};

/**
 * Lấy phiếu giảm giá của người dùng
 */
export const layPhieuGiamGiaTheoTaiKhoan = async (
    taiKhoanId: number
): Promise<ApiResponse<TaiKhoanPhieuGiamGia[]>> => {
    try {
        const res = await api.get(`/api/PhieuGiamGia/GetByTaiKhoan/${taiKhoanId}`);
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
        console.error("Lỗi khi lấy phiếu giảm giá:", error);
        return {
            success: false,
            message: error.response?.data?.Message || error.response?.data?.message || "Không thể lấy phiếu giảm giá.",
        };
    }
};

/**
 * Nhận phiếu giảm giá
 */
export const nhanPhieuGiamGia = async (
    taiKhoanId: number,
    phieuGiamGiaId: number
): Promise<ApiResponse<void>> => {
    try {
        const res = await api.post(`/api/PhieuGiamGia/NhanPhieu`, {
            taiKhoanId,
            phieuGiamGiaId,
        });
        const json = res.data;

        if (json?.Success !== undefined || json?.success) {
            return {
                success: json.Success ?? json.success ?? true,
                message: json.Message ?? json.message ?? "",
            };
        }

        return {
            success: false,
            message: json?.Message ?? json?.message ?? "Dữ liệu trả về sai định dạng.",
        };
    } catch (error: any) {
        console.error("Lỗi khi nhận phiếu giảm giá:", error);
        return {
            success: false,
            message: error.response?.data?.Message || error.response?.data?.message || "Không thể nhận phiếu giảm giá.",
        };
    }
};

