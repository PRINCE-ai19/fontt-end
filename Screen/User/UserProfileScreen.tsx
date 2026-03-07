import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert,
    ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { getUserId } from "../../Data/repositories/GioHang";
import { layThongTinTaiKhoan, capNhatTaiKhoan, TaiKhoan } from "../../Data/repositories/TaiKhoan";
import * as SecureStore from "expo-secure-store";

export default function UserProfileScreen() {
    const navigation = useNavigation<any>();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [taiKhoanId, setTaiKhoanId] = useState<number | null>(null);
    const [userInfo, setUserInfo] = useState<TaiKhoan | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);

    const [formData, setFormData] = useState({
        hoTen: "",
        email: "",
        soDienThoai: "",
        diaChi: "",
    });

    useEffect(() => {
        loadUserData();
    }, []);

    const loadUserData = async () => {
        try {
            // Lấy thông tin từ SecureStore (đã lưu khi đăng nhập)
            const userInfoStr = await SecureStore.getItemAsync("userInfo");
            if (userInfoStr) {
                const savedUserInfo = JSON.parse(userInfoStr);
                const userId = savedUserInfo.id;
                const role = savedUserInfo.role;
                
                setTaiKhoanId(userId);
                setIsAdmin(role === "Admin");
                
                // Hiển thị thông tin cơ bản từ SecureStore ngay
                setFormData({
                    hoTen: savedUserInfo.hoTen || "",
                    email: savedUserInfo.email || "",
                    soDienThoai: "",
                    diaChi: "",
                });
                
                // Tạo userInfo tạm từ thông tin đã lưu
                setUserInfo({
                    id: userId,
                    hoTen: savedUserInfo.hoTen || "",
                    email: savedUserInfo.email || "",
                    soDienThoai: "",
                    diaChi: "",
                });
                
                setLoading(false);
                
                // Gọi API để lấy thông tin đầy đủ (soDienThoai, diaChi) nếu có
                const res = await layThongTinTaiKhoan(userId);
                if (res.success && res.data) {
                    setUserInfo(res.data);
                    setFormData({
                        hoTen: res.data.hoTen || savedUserInfo.hoTen || "",
                        email: res.data.email || savedUserInfo.email || "",
                        soDienThoai: res.data.soDienThoai || "",
                        diaChi: res.data.diaChi || "",
                    });
                }
            } else {
                // Nếu không có thông tin trong SecureStore, thử lấy từ API
                const id = await getUserId();
                if (id) {
                    const userId = Number(id);
                    setTaiKhoanId(userId);
                    const res = await layThongTinTaiKhoan(userId);
                    if (res.success && res.data) {
                        setUserInfo(res.data);
                        setFormData({
                            hoTen: res.data.hoTen || "",
                            email: res.data.email || "",
                            soDienThoai: res.data.soDienThoai || "",
                            diaChi: res.data.diaChi || "",
                        });
                    } else {
                        Alert.alert("Lỗi", res.message || "Không thể tải thông tin người dùng");
                    }
                } else {
                    Alert.alert("Lỗi", "Vui lòng đăng nhập để xem thông tin");
                }
                setLoading(false);
            }
        } catch (error) {
            console.error("Lỗi khi load thông tin:", error);
            Alert.alert("Lỗi", "Đã xảy ra lỗi khi tải thông tin");
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!taiKhoanId) {
            Alert.alert("Lỗi", "Không tìm thấy thông tin người dùng");
            return;
        }

        // Validation
        if (!formData.hoTen.trim()) {
            Alert.alert("Lỗi", "Vui lòng nhập họ tên");
            return;
        }

        if (!formData.email.trim()) {
            Alert.alert("Lỗi", "Vui lòng nhập email");
            return;
        }

        setSaving(true);
        try {
            const res = await capNhatTaiKhoan(taiKhoanId, {
                hoTen: formData.hoTen.trim(),
                email: formData.email.trim(),
                soDienThoai: formData.soDienThoai.trim() || undefined,
                diaChi: formData.diaChi.trim() || undefined,
            });

            if (res.success && res.data) {
                setUserInfo(res.data);
                setIsEditing(false);
                
                // Cập nhật lại thông tin trong SecureStore
                await SecureStore.setItemAsync("userInfo", JSON.stringify({
                    id: res.data.id,
                    hoTen: res.data.hoTen,
                    email: res.data.email,
                    role: "User" // Giữ nguyên role
                }));
                
                Alert.alert("Thành công", "Cập nhật thông tin thành công");
            } else {
                Alert.alert("Lỗi", res.message || "Không thể cập nhật thông tin");
            }
        } catch (error) {
            Alert.alert("Lỗi", "Đã xảy ra lỗi khi cập nhật thông tin");
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = async () => {
        Alert.alert(
            "Đăng xuất",
            "Bạn có chắc chắn muốn đăng xuất?",
            [
                { text: "Hủy", style: "cancel" },
                {
                    text: "Đăng xuất",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await SecureStore.deleteItemAsync("userToken");
                            await SecureStore.deleteItemAsync("userInfo");
                            navigation.reset({
                                index: 0,
                                routes: [{ name: "auth", params: { screen: "login" } }],
                            });
                        } catch (error) {
                            console.error("Lỗi khi đăng xuất:", error);
                        }
                    },
                },
            ]
        );
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={{ marginTop: 10 }}>Đang tải thông tin...</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Thông tin người dùng</Text>
                </View>

                {/* Avatar Section */}
                <View style={styles.avatarSection}>
                    <View style={styles.avatarContainer}>
                        <Ionicons name="person" size={60} color="#007AFF" />
                    </View>
                    <Text style={styles.userName}>{userInfo?.hoTen || "Người dùng"}</Text>
                </View>

                {/* Form Section */}
                <View style={styles.formSection}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Họ tên *</Text>
                        <TextInput
                            style={[styles.input, !isEditing && styles.inputDisabled]}
                            value={formData.hoTen}
                            onChangeText={(text) => setFormData({ ...formData, hoTen: text })}
                            placeholder="Nhập họ tên"
                            editable={isEditing}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Email *</Text>
                        <TextInput
                            style={[styles.input, !isEditing && styles.inputDisabled]}
                            value={formData.email}
                            onChangeText={(text) => setFormData({ ...formData, email: text })}
                            placeholder="Nhập email"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            editable={isEditing}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Số điện thoại</Text>
                        <TextInput
                            style={[styles.input, !isEditing && styles.inputDisabled]}
                            value={formData.soDienThoai}
                            onChangeText={(text) => setFormData({ ...formData, soDienThoai: text })}
                            placeholder="Nhập số điện thoại"
                            keyboardType="phone-pad"
                            editable={isEditing}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Địa chỉ</Text>
                        <TextInput
                            style={[styles.input, styles.textArea, !isEditing && styles.inputDisabled]}
                            value={formData.diaChi}
                            onChangeText={(text) => setFormData({ ...formData, diaChi: text })}
                            placeholder="Nhập địa chỉ"
                            multiline
                            numberOfLines={3}
                            editable={isEditing}
                        />
                    </View>

                    {/* Action Buttons */}
                    {isEditing ? (
                        <View style={styles.buttonGroup}>
                            <TouchableOpacity
                                style={[styles.button, styles.saveButton]}
                                onPress={handleSave}
                                disabled={saving}
                            >
                                {saving ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <>
                                        <Ionicons name="checkmark" size={20} color="#fff" />
                                        <Text style={styles.buttonText}>Lưu</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.button, styles.cancelButton]}
                                onPress={() => {
                                    if (userInfo) {
                                        setFormData({
                                            hoTen: userInfo.hoTen || "",
                                            email: userInfo.email || "",
                                            soDienThoai: userInfo.soDienThoai || "",
                                            diaChi: userInfo.diaChi || "",
                                        });
                                    }
                                    setIsEditing(false);
                                }}
                                disabled={saving}
                            >
                                <Ionicons name="close" size={20} color="#666" />
                                <Text style={[styles.buttonText, styles.cancelButtonText]}>Hủy</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <TouchableOpacity
                            style={[styles.button, styles.editButton]}
                            onPress={() => setIsEditing(true)}
                        >
                            <Ionicons name="pencil" size={20} color="#007AFF" />
                            <Text style={[styles.buttonText, styles.editButtonText]}>Chỉnh sửa</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Order History Button */}
                <TouchableOpacity
                    style={styles.orderButton}
                    onPress={() => navigation.navigate("OrderHistory")}
                >
                    <Ionicons name="receipt-outline" size={20} color="#007AFF" />
                    <Text style={styles.orderButtonText}>Đơn hàng</Text>
                </TouchableOpacity>

                {/* Voucher Button */}
                <TouchableOpacity
                    style={styles.orderButton}
                    onPress={() => navigation.navigate("Voucher")}
                >
                    <Ionicons name="ticket-outline" size={20} color="#007AFF" />
                    <Text style={styles.orderButtonText}>Phiếu giảm giá</Text>
                </TouchableOpacity>

                {/* Admin Button - Only show if user is Admin */}
                {isAdmin && (
                    <TouchableOpacity
                        style={styles.orderButton}
                        onPress={() => navigation.navigate("Admin")}
                    >
                        <Ionicons name="settings-outline" size={20} color="#007AFF" />
                        <Text style={styles.orderButtonText}>Quản trị</Text>
                    </TouchableOpacity>
                )}

                {/* Logout Button */}
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={20} color="#ff3040" />
                    <Text style={styles.logoutButtonText}>Đăng xuất</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f5f5f5",
    },
    scrollView: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    header: {
        backgroundColor: "#fff",
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#e0e0e0",
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#333",
    },
    avatarSection: {
        backgroundColor: "#fff",
        alignItems: "center",
        paddingVertical: 30,
        marginTop: 10,
    },
    avatarContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: "#e3f2fd",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 15,
    },
    userName: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#333",
    },
    formSection: {
        backgroundColor: "#fff",
        marginTop: 10,
        padding: 15,
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#333",
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        backgroundColor: "#fff",
    },
    inputDisabled: {
        backgroundColor: "#f5f5f5",
        color: "#666",
    },
    textArea: {
        height: 80,
        textAlignVertical: "top",
    },
    buttonGroup: {
        flexDirection: "row",
        gap: 10,
        marginTop: 10,
    },
    button: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        padding: 15,
        borderRadius: 8,
        gap: 8,
    },
    saveButton: {
        backgroundColor: "#007AFF",
    },
    cancelButton: {
        backgroundColor: "#f0f0f0",
    },
    editButton: {
        backgroundColor: "#e3f2fd",
        marginTop: 10,
    },
    buttonText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#fff",
    },
    cancelButtonText: {
        color: "#666",
    },
    editButtonText: {
        color: "#007AFF",
    },
    orderButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#fff",
        marginTop: 10,
        marginHorizontal: 15,
        padding: 15,
        borderRadius: 8,
        gap: 8,
    },
    orderButtonText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#007AFF",
    },
    logoutButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#fff",
        marginTop: 10,
        marginHorizontal: 15,
        padding: 15,
        borderRadius: 8,
        gap: 8,
        marginBottom: 20,
    },
    logoutButtonText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#ff3040",
    },
});

