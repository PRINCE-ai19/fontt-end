import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View, StyleSheet, Alert } from "react-native";
import { DatLaiMatKhau } from "../../Data/repositories/QuenMatKhau";
import { useNavigation } from "@react-navigation/native";

export default function ForgotPasswordScreen({ route }: any) {
    const navigation = useNavigation<any>();
    const { email } = route.params;
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");


    const handleResetPassword = async () => {
        if (!otp || !newPassword)
            return Alert.alert("Lỗi", "Vui lòng nhập đủ OTP và mật khẩu mới!");

        const res = await DatLaiMatKhau({ email, otp, newPassword });
        Alert.alert(res.success ? "Thành công" : "Thất bại", res.message);

        if (res.success) {
            navigation.navigate("login");
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Đặt lại mật khẩu</Text>

            <Text style={styles.label}>Email: {email}</Text>

            <TextInput
                style={styles.input}
                placeholder="Nhập mã OTP"
                keyboardType="numeric"
                value={otp}
                onChangeText={setOtp}
            />

            <TextInput
                style={styles.input}
                placeholder="Nhập mật khẩu mới"
                secureTextEntry
                value={newPassword}
                onChangeText={setNewPassword}
            />

            <TouchableOpacity style={styles.button} onPress={handleResetPassword}>
                <Text style={styles.buttonText}>Xác nhận</Text>
            </TouchableOpacity>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: "#45c6dd" },
    title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
    label: { marginBottom: 10, textAlign: "center", color: "#444" },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        padding: 12,
        borderRadius: 10,
        marginBottom: 20,
        backgroundColor: "#fff"
    },
    button: {
        backgroundColor: "#28A745",
        padding: 15,
        borderRadius: 10,
        alignItems: "center",
    },
    buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});