import axios from "axios";

const api = axios.create({
    baseURL: "http://10.0.2.2:5277",
    timeout: 7000,
    headers: {
        "Content-Type": "application/json"
    }
})

// axios chạy qua đoạn interceptor này để xem lấy token
api.interceptors.request.use(async (conf) => {
    try {
        const SecureStore = require("expo-secure-store");
        const token = await SecureStore.getItemAsync("userToken");

        if (token) {
            conf.headers.Authorization = `Bearer ${token}`;
        }
    } catch (e) {
        console.error("Lỗi lấy Token", e);
    }
    return conf;

});

export default api;

