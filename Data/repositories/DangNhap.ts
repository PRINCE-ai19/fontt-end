import api from "../api/Api";
import * as SecureStore from "expo-secure-store";

export interface User {
    taiKhoan: string;
    matKhau: string;
}

export interface ApiResponse {
    success: boolean;
    message: string;
    data: User;
}


export const DangNhap = async (data: User) => {
    try {
        const res = await api.post(`/api/DangNhap/login`, data);

        if (res.data.success) {
            const user = res.data.data;
            console.log("Login response user:", user);
            console.log("User role:", user.role || user.Role);

            // lưu Token
            await SecureStore.setItemAsync("userToken", user.token || user.Token);

            const role = user.role || user.Role || "User";
            console.log("Saving role to SecureStore:", role);

            await SecureStore.setItemAsync("userInfo", JSON.stringify({
                id: user.id || user.Id,
                hoTen: user.hoTen || user.HoTen,
                email: user.email || user.Email,
                role: role
            }))

            return { success: true, user }
        }

        return { success: false, message: res.data.message };
    } catch (e: any) {
        console.error("Lỗi đăng nhập:", e.ApiResponse?.data || e.message);
        return { success: false, message: "Lỗi kết nối Server" }
    }
}