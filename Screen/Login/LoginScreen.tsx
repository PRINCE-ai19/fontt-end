import React, { useState } from "react";
import { Alert, ActivityIndicator, Text, TextInput, TouchableOpacity, View, StyleSheet, } from "react-native";
import { DangNhap } from "../../Data/repositories/DangNhap";
import { useNavigation } from "@react-navigation/native";

export default function LoginScreen() {
    const [taiKhoan, setTaiKhoan] = useState("");
    const [matKhau, setMatKhau] = useState("");
    const [loading, setLoading] = useState(false);

    const navigation = useNavigation<any>();

    const handleLogin = async () => {
        if (!taiKhoan.trim() || !matKhau.trim()) {
            Alert.alert("Lỗi", "Vui lòng nhập đầy đủ tài khoản và mật khẩu!");
            return;
        }

        try {
            setLoading(true);
            const result = await DangNhap({ taiKhoan, matKhau });

            if (result.success) {
                const userRole = result.user.role || result.user.Role || "User";
                console.log("Login successful, user role:", userRole);
                
                Alert.alert("Đăng nhập thành công", `Xin chào ${result.user.hoTen || result.user.HoTen}!`);
                
                // Nếu là Admin thì vào trang Admin, không thì vào trang chủ
                if (userRole === "Admin") {
                    // Navigate đến inapp stack trước
                    navigation.navigate("inapp", { screen: "Admin" });
                } else {
                    navigation.navigate("inapp");
                }
            } else {
                Alert.alert("Đăng nhập thất bại", result.message || "Sai tài khoản hoặc mật khẩu!");
            }
        } catch (error) {
            Alert.alert("Lỗi hệ thống", "Không thể kết nối đến máy chủ!");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Đăng nhập</Text>

            <TextInput
                placeholder="Nhập tài khoản"
                placeholderTextColor="#888"
                style={styles.input}
                value={taiKhoan}
                onChangeText={setTaiKhoan}
                autoCapitalize="none"
            />

            <TextInput
                placeholder="Nhập mật khẩu"
                placeholderTextColor="#888"
                style={styles.input}
                secureTextEntry
                value={matKhau}
                onChangeText={setMatKhau}
            />

            <TouchableOpacity
                style={[styles.button, loading && { opacity: 0.6 }]}
                onPress={handleLogin}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.buttonText}>Đăng nhập</Text>
                )}
            </TouchableOpacity>


            <TouchableOpacity
                style={styles.forgotButton}
                onPress={() => navigation.navigate("ResetPassword")}
            >
                <Text style={styles.forgotText}>Quên mật khẩu?</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.buttonRegister}
                onPress={() => navigation.navigate("register")}
            >
                <Text style={styles.registerText}>
                    Chưa có tài khoản?{" "}
                    <Text style={{ fontWeight: "bold" }}>Đăng ký</Text>
                </Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#45c6dd",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    title: {
        fontSize: 26,
        fontWeight: "bold",
        color: "#fff",
        marginBottom: 30,
    },
    input: {
        width: "90%",
        backgroundColor: "#fff",
        borderRadius: 10,
        padding: 12,
        marginBottom: 15,
        fontSize: 16,
        color: "#333",
    },
    button: {
        width: "90%",
        backgroundColor: "#0c87a8",
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 10,
    },
    buttonText: {
        color: "#fff",
        fontSize: 18,
        fontWeight: "bold",
    },
    buttonRegister: {
        alignItems: "center",
    },
    registerText: {
        fontSize: 14,
        color: "#555",
    },
    forgotButton: {
        marginTop: 5,
        marginBottom: 20,
    },
    forgotText: {
        color: "#007bff",
        textDecorationLine: "underline",
    },
});
