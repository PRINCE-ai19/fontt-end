import api from "../api/Api";

export interface ThongBao {
    id: number;
    taiKhoanId: number;
    tieuDe: string;
    noiDung: string;
    ngayTao: string; // ISO date string
    daXem: boolean;
}


export interface ThongBaoModel {
    taiKhoanId: number;
    tieuDe: string;
    noiDung: string;
}

export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data?: T;
}

/**
 * Lấy tất cả thông báo theo tài khoản
 */
export const getThongBao = async (idTaiKhoan: number): Promise<ThongBao[]> => {
    try {
        const res = await api.get(`/api/ThongBao?idTaiKhoan=${idTaiKhoan}`);
        return res.data.data;
    } catch (error) {
        console.error("Lỗi khi lấy danh sách thông báo:", error);
        throw error;
    }
};

/**
 * Xem chi tiết thông báo
 */
export const getThongBaoDetail = async (id: number): Promise<ThongBao> => {
    try {
        const res = await api.get(`/api/ThongBao/detail?id=${id}`);
        return res.data.data;
    } catch (error) {
        console.error("Lỗi khi lấy chi tiết thông báo:", error);
        throw error;
    }
};

/**
 * Xóa thông báo
 */
export const deleteThongBao = async (id: number): Promise<ApiResponse<null>> => {
    try {
        const response = await api.delete(`/api/ThongBao/delete?id=${id}`);
        return response.data;
    } catch (error) {
        console.error("Lỗi khi xóa thông báo:", error);
        throw error;
    }
};