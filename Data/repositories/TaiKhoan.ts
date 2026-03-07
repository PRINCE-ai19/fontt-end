import api from "../api/Api";

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data?: T;
}

export interface TaiKhoan {
    id: number;
    hoTen: string;
    email: string;
    soDienThoai?: string;
    diaChi?: string;
    ngayDangKy?: string;
}

export interface CapNhatTaiKhoanRequest {
    hoTen: string;
    email: string;
    soDienThoai?: string;
    diaChi?: string;
}

/**
 * Lấy thông tin tài khoản theo ID
 */
export const layThongTinTaiKhoan = async (id: number): Promise<ApiResponse<TaiKhoan>> => {
    try {
        const res = await api.get(`/api/TaiKhoan/${id}`);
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
        console.error("Lỗi khi lấy thông tin tài khoản:", error);
        return {
            success: false,
            message: error.response?.data?.Message || error.response?.data?.message || "Không thể lấy thông tin tài khoản.",
        };
    }
};

/**
 * Cập nhật thông tin tài khoản
 */
export const capNhatTaiKhoan = async (
    id: number,
    data: CapNhatTaiKhoanRequest
): Promise<ApiResponse<TaiKhoan>> => {
    try {
        const res = await api.put(`/api/TaiKhoan/${id}`, data);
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
        console.error("Lỗi khi cập nhật thông tin tài khoản:", error);
        return {
            success: false,
            message: error.response?.data?.Message || error.response?.data?.message || "Không thể cập nhật thông tin tài khoản.",
        };
    }
};

