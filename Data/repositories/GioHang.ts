import api from "../api/Api";
import * as SecureStore from "expo-secure-store";

export interface ApiResponse {
    success: boolean;
    message: string;
    tongTien: number;
    tongSoLuong: number;
    data: GioHangItem[];
}

export interface GioHangItem {
    chiTietId: number;
    sanPhamId: number;
    tenSanPham: string;
    gia: number;
    soLuong: number;
    thanhTien: number;
    anhDaiDien?: string;
}

// lấy userid 
export const getUserId = async (): Promise<number | null> => {
    try {
        const userData = await SecureStore.getItemAsync("userInfo");
        if (userData) {
            const user = JSON.parse(userData);
            return user.id;
        }
    } catch (e: any) {
        console.error("Lỗi lấy userId từ SecureStore:", e);
    }
    return null;
};

// xem chi tiết 
export const xemChiTietGioHang = async (taiKhoanId: number): Promise<ApiResponse> => {
    try {
        const res = await api.get(`/api/GioHang/XemChiTiet/${taiKhoanId}`);
        return res.data;
    } catch (e: any) {
        console.error("Lỗi khi tải giỏ hàng:", e.message);
        return {
            success: false,
            message: "Không thể tải giỏ hàng.",
            tongTien: 0,
            tongSoLuong: 0,
            data: [],
        };
    }
};

// thêm sản phẩm vào giỏ

export const themVaoGio = async (payload: { taiKhoanId: number; sanPhamId: number; soLuong: number; })
    : Promise<{ success: boolean; message: string }> => {
    try {
        const res = await api.post(`/api/GioHang/Them`, payload);
        return res.data;
    } catch (e: any) {
        console.error("Lỗi thêm vào giỏ hàng:", e.message);
        return { success: false, message: "Không thể thêm sản phẩm vào giỏ hàng." };
    }
};

// cập nhật số lượng giỏ hàng 
export const capNhatSoLuong = async (chiTietId: number, soLuongMoi: number)
    : Promise<{ success: boolean; message: string }> => {
    try {
        const res = await api.put(`/api/GioHang/CapNhat?chiTietId=${chiTietId}&soLuongMoi=${soLuongMoi}`);
        return res.data;
    } catch (e: any) {
        console.error("Lỗi cập nhật số lượng:", e.message);
        return { success: false, message: "Không thể cập nhật số lượng." };
    }
}

// Xóa 1 sản phẩm

export const xoaSanPham = async (chiTietId: number)
    : Promise<{ success: boolean; message: string }> => {
    try {
        const res = await api.delete(`/api/GioHang/Xoa/${chiTietId}`);
        return res.data;
    } catch (e: any) {
        console.error("Lỗi xóa sản phẩm:", e.message);
        return { success: false, message: "Không thể xóa sản phẩm khỏi giỏ hàng." };
    }
}

// clear giỏ hàng
export const xoaTatCa = async (taiKhoanId: number)
    : Promise<{ success: boolean; message: string }> => {
    try {
        const res = await api.delete(`/api/GioHang/Clear/${taiKhoanId}`);
        return res.data;
    } catch (e: any) {
        console.error("Lỗi xóa toàn bộ giỏ hàng :", e.message);
        return { success: false, message: "Không thể xóa toàn bộ sản phẩm trong giỏ hàng." };
    }
}