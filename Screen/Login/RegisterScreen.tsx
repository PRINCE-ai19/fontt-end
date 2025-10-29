import { useState } from "react";
import { View, StyleSheet, Text, TextInput, TouchableOpacity, Alert } from "react-native";
import { DangKy } from "../../Data/repositories/DangKy";
import { useNavigation } from "@react-navigation/native";

export default function RegisterScreen() {
    const [hoTen, setHoTen] = useState("");
    const [soDienThoai, setSoDienThoai] = useState("");
    const [email, setEmail] = useState("");
    const [matKhau, setMatKhau] = useState("");
    const [xacNhanMatKhau, setXacNhanMatKhau] = useState("");

    const navigation = useNavigation<any>();

    const handleRegister = async () => {
        const result = await DangKy({ hoTen, soDienThoai, email, matKhau, xacNhanMatKhau });

        if (result.success) {
            Alert.alert("Thành Công", result.message);
            navigation.navigate("login");

        } else {
            Alert.alert("Thất bại", result.message)
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Đăng ký tài khoản</Text>

            <TextInput style={styles.input} placeholder="Họ Tên" value={hoTen} onChangeText={setHoTen} />
            <TextInput placeholder="Số điện thoại" style={styles.input} onChangeText={setSoDienThoai} value={soDienThoai} />
            <TextInput placeholder="Email" style={styles.input} onChangeText={setEmail} value={email} />
            <TextInput placeholder="Mật khẩu" style={styles.input} secureTextEntry onChangeText={setMatKhau} value={matKhau} />
            <TextInput placeholder="Xác nhận mật khẩu" style={styles.input} secureTextEntry onChangeText={setXacNhanMatKhau} value={xacNhanMatKhau} />

            <TouchableOpacity
                style={styles.buttonRegister}
                onPress={handleRegister}
            >
                <Text style={styles.buttonText}>Đăng Ký</Text>
            </TouchableOpacity>

        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#45c6dd", padding: 20 },
    title: { fontSize: 24, fontWeight: "bold", color: "#fff", marginBottom: 30 },
    input: { width: "90%", backgroundColor: "#fff", borderRadius: 10, padding: 12, marginBottom: 15 },
    button: { width: "90%", backgroundColor: "#0c87a8", padding: 14, borderRadius: 10, alignItems: "center" },
    buttonText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
    buttonRegister: { backgroundColor: "#2196F3", paddingVertical: 15, borderRadius: 10, alignItems: "center", marginTop: 5, marginBottom: 15, },

});