import api from "../api/Api";

export interface DanhMuc {
    id: number;
    tenDanhMuc: string;
    moTa?: string;
}

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export const LayTatCaDanhMuc = async (): Promise<ApiResponse<DanhMuc[]>> => {
    try {
        const res = await api.get(`/api/Category`)
        const data = res.data;

        return {
            success: data.success,
            message: data.message,
            data: data.data
        };
    } catch (e: any) {
        console.error(" Lỗi khi lấy danh mục:", e.response?.data || e.message);
        return {
            success: false,
            message: "Không thể kết nối đến server!",
            data: []
        };
    }
}