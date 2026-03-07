import api from "../api/Api";

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data?: T;
}

export interface DanhMuc {
    id: number;
    tenDanhMuc: string;
    moTa?: string;
}

/**
 * Lấy tất cả danh mục
 */
export const layTatCaDanhMuc = async (): Promise<ApiResponse<DanhMuc[]>> => {
    try {
        const res = await api.get(`/api/Category`);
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
        console.error("Lỗi khi lấy danh mục:", error);
        return {
            success: false,
            message: error.response?.data?.Message || error.response?.data?.message || "Không thể lấy danh mục.",
        };
    }
};

/**
 * Tạo danh mục mới
 */
export const taoDanhMuc = async (data: { tenDanhMuc: string; moTa?: string }): Promise<ApiResponse<DanhMuc>> => {
    try {
        const res = await api.post(`/api/Category`, data);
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
        console.error("Lỗi khi tạo danh mục:", error);
        return {
            success: false,
            message: error.response?.data?.Message || error.response?.data?.message || "Không thể tạo danh mục.",
        };
    }
};

/**
 * Cập nhật danh mục
 */
export const capNhatDanhMuc = async (
    id: number,
    data: { tenDanhMuc: string; moTa?: string }
): Promise<ApiResponse<DanhMuc>> => {
    try {
        const res = await api.put(`/api/Category/${id}`, data);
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
        console.error("Lỗi khi cập nhật danh mục:", error);
        return {
            success: false,
            message: error.response?.data?.Message || error.response?.data?.message || "Không thể cập nhật danh mục.",
        };
    }
};

/**
 * Xóa danh mục
 */
export const xoaDanhMuc = async (id: number): Promise<ApiResponse<void>> => {
    try {
        const res = await api.delete(`/api/Category/${id}`);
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
        console.error("Lỗi khi xóa danh mục:", error);
        return {
            success: false,
            message: error.response?.data?.Message || error.response?.data?.message || "Không thể xóa danh mục.",
        };
    }
};

