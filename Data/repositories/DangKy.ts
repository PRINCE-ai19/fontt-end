import api from "../api/Api";
import * as SecureStore from "expo-secure-store";

export interface NewUser {
    hoTen: string;
    soDienThoai: string;
    email: string;
    matKhau: string;
    xacNhanMatKhau: string;
}
export interface ApiResponse {
    success: boolean;
    message: string;
    data?: {
        id: number;
        hoTen: string;
        email: string;
        soDienThoai: string;
    };
}


// Gửi yêu cầu đăng ký tài khoản mới

export const DangKy = async (user: NewUser): Promise<ApiResponse> => {
    try {
        const res = await api.post(`/api/DangKy/register`, user);

        const apiData = res.data;
        console.log("📦 Phản hồi từ backend:", apiData);

        if (apiData.success) {

            //  Lưu HoTen (hoặc thông tin khác nếu cần)
            if (apiData.data?.hoTen) {
                await SecureStore.setItemAsync("userHoTen", apiData.data.hoTen);
            }

            return {
                success: true,
                message: apiData.message || "Đăng ký thành công!",

            };
        }

        return {
            success: false,
            message: apiData.message || "Đăng ký thất bại!",
        };
    } catch (e: any) {
        console.error("❌ Lỗi đăng ký:", e.response?.data || e.message);
        return {
            success: false,
            message: "Không thể kết nối tới server!",
        };

    }
};
