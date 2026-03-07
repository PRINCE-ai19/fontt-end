import api from "../api/Api";

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data?: T;
}

export interface SanPhamYeuThich {
    id: number;
    sanPhamId: number;
    ngayTao?: string;
    sanPham?: {
        id: number;
        tenSanPham: string;
        thuongHieu?: string;
        gia: number;
        giaGiam?: number;
        soLuongTon?: number;
        moTa?: string;
        ngayThem?: string;
        hinhAnhDaiDien?: string;
        danhMuc?: string;
    };
}

export interface FavoriteCheckResponse {
    isFavorite: boolean;
}

export interface ToggleFavoriteResponse {
    isFavorite: boolean;
}

/**
 * Lấy danh sách sản phẩm yêu thích của user
 */
export const laySanPhamYeuThich = async (taiKhoanId: number): Promise<ApiResponse<SanPhamYeuThich[]>> => {
    try {
        const res = await api.get(`/api/SanPhamYeuThich/${taiKhoanId}`);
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
        console.error("Lỗi khi lấy danh sách sản phẩm yêu thích:", error);
        return {
            success: false,
            message: error.response?.data?.Message || error.response?.data?.message || "Không thể lấy danh sách sản phẩm yêu thích.",
            data: [],
        };
    }
};

/**
 * Kiểm tra sản phẩm có trong yêu thích không
 */
export const kiemTraYeuThich = async (
    taiKhoanId: number,
    sanPhamId: number
): Promise<ApiResponse<FavoriteCheckResponse>> => {
    try {
        const res = await api.get(`/api/SanPhamYeuThich/Check?taiKhoanId=${taiKhoanId}&sanPhamId=${sanPhamId}`);
        const json = res.data;

        if (json?.Success !== undefined || json?.success) {
            return {
                success: json.Success ?? json.success ?? true,
                message: json.Message ?? json.message ?? "",
                data: json.Data ?? json.data ?? { isFavorite: false },
            };
        }

        return {
            success: false,
            message: json?.Message ?? json?.message ?? "Dữ liệu trả về sai định dạng.",
            data: { isFavorite: false },
        };
    } catch (error: any) {
        console.error("Lỗi khi kiểm tra yêu thích:", error);
        return {
            success: false,
            message: error.response?.data?.Message || error.response?.data?.message || "Không thể kiểm tra yêu thích.",
            data: { isFavorite: false },
        };
    }
};

/**
 * Thêm sản phẩm vào yêu thích
 */
export const themYeuThich = async (
    taiKhoanId: number,
    sanPhamId: number
): Promise<ApiResponse<void>> => {
    try {
        const res = await api.post(`/api/SanPhamYeuThich?taiKhoanId=${taiKhoanId}&sanPhamId=${sanPhamId}`);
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
        console.error("Lỗi khi thêm yêu thích:", error);
        return {
            success: false,
            message: error.response?.data?.Message || error.response?.data?.message || "Không thể thêm sản phẩm vào yêu thích.",
        };
    }
};

/**
 * Xóa sản phẩm khỏi yêu thích
 */
export const xoaYeuThich = async (
    taiKhoanId: number,
    sanPhamId: number
): Promise<ApiResponse<void>> => {
    try {
        const res = await api.delete(`/api/SanPhamYeuThich?taiKhoanId=${taiKhoanId}&sanPhamId=${sanPhamId}`);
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
        console.error("Lỗi khi xóa yêu thích:", error);
        return {
            success: false,
            message: error.response?.data?.Message || error.response?.data?.message || "Không thể xóa sản phẩm khỏi yêu thích.",
        };
    }
};

/**
 * Toggle yêu thích (thêm nếu chưa có, xóa nếu đã có)
 */
export const toggleYeuThich = async (
    taiKhoanId: number,
    sanPhamId: number
): Promise<ApiResponse<ToggleFavoriteResponse>> => {
    try {
        const res = await api.post(`/api/SanPhamYeuThich/Toggle?taiKhoanId=${taiKhoanId}&sanPhamId=${sanPhamId}`);
        const json = res.data;

        if (json?.Success !== undefined || json?.success) {
            return {
                success: json.Success ?? json.success ?? true,
                message: json.Message ?? json.message ?? "",
                data: json.Data ?? json.data ?? { isFavorite: false },
            };
        }

        return {
            success: false,
            message: json?.Message ?? json?.message ?? "Dữ liệu trả về sai định dạng.",
            data: { isFavorite: false },
        };
    } catch (error: any) {
        console.error("Lỗi khi toggle yêu thích:", error);
        return {
            success: false,
            message: error.response?.data?.Message || error.response?.data?.message || "Không thể thay đổi trạng thái yêu thích.",
            data: { isFavorite: false },
        };
    }
};

