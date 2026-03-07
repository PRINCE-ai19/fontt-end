import { useState } from "react";
import { Alert, Text, TextInput, TouchableOpacity, View, StyleSheet } from "react-native";
import { GuiEmail } from "../../Data/repositories/GuiEmail";
import { useNavigation } from "@react-navigation/native";

export default function SendOtpScreen() {
    const navigation = useNavigation<any>();
    const [email, setEmail] = useState("");

    const handleSetOtp = async () => {
        if (!email) {
            Alert.alert("Lỗi", "Vui lòng nhập email!");
        }

        const result = await GuiEmail(email);
        if (result.success) {
            Alert.alert("Thành Công", result.message);
            navigation.navigate("ForgotPassword", { email });
        } else {
            Alert.alert("lỗi", result.message);

        }
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Quên mật khẩu</Text>
            <TextInput
                style={styles.input}
                placeholder="Nhập Email của bạn"
                value={email}
                onChangeText={setEmail}
            />
            <TouchableOpacity style={styles.button} onPress={handleSetOtp}>
                <Text style={styles.buttonText} >Gửi mã Otp</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: "center", backgroundColor: "#45c6dd", padding: 20 },
    title: { fontSize: 22, textAlign: "center", marginBottom: 20 },
    input: { borderWidth: 1, padding: 10, borderRadius: 10, marginBottom: 20, backgroundColor: "#fff" },
    button: { backgroundColor: "#007bff", padding: 15, borderRadius: 10 },
    buttonText: { color: "white", textAlign: "center", fontWeight: "bold" }
});