import api from "../api/Api";

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data?: T;
}

export interface DanhGia {
    id: number;
    taiKhoanId?: number;
    sanPhamId?: number;
    soSao?: number;
    noiDung?: string;
    ngayDanhGia?: string;
}

export interface DanhGiaRequest {
    taiKhoanId: number;
    sanPhamId: number;
    soSao: number;
    noiDung?: string;
}

/**
 * Lấy đánh giá của user cho sản phẩm
 */
export const layDanhGiaTheoUserVaSanPham = async (
    taiKhoanId: number,
    sanPhamId: number
): Promise<ApiResponse<DanhGia>> => {
    try {
        const res = await api.get(
            `/api/DanhGia/GetByUserAndProduct?taiKhoanId=${taiKhoanId}&sanPhamId=${sanPhamId}`
        );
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
        console.error("Lỗi khi lấy đánh giá:", error);
        return {
            success: false,
            message: error.response?.data?.Message || error.response?.data?.message || "Không thể lấy đánh giá.",
        };
    }
};

/**
 * Tạo hoặc cập nhật đánh giá
 */
export const taoHoacCapNhatDanhGia = async (data: DanhGiaRequest): Promise<ApiResponse<void>> => {
    try {
        const res = await api.post(`/api/DanhGia`, data);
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
        console.error("Lỗi khi lưu đánh giá:", error);
        return {
            success: false,
            message: error.response?.data?.Message || error.response?.data?.message || "Không thể lưu đánh giá.",
        };
    }
};

/**
 * Xóa đánh giá
 */
export const xoaDanhGia = async (taiKhoanId: number, sanPhamId: number): Promise<ApiResponse<void>> => {
    try {
        const res = await api.delete(`/api/DanhGia?taiKhoanId=${taiKhoanId}&sanPhamId=${sanPhamId}`);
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
        console.error("Lỗi khi xóa đánh giá:", error);
        return {
            success: false,
            message: error.response?.data?.Message || error.response?.data?.message || "Không thể xóa đánh giá.",
        };
    }
};

