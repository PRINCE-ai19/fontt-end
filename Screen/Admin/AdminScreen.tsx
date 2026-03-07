import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as SecureStore from "expo-secure-store";
import { getUserId } from "../../Data/repositories/GioHang";
import { layThongTinTaiKhoan } from "../../Data/repositories/TaiKhoan";

export default function AdminScreen() {
    const navigation = useNavigation<any>();
    const [loading, setLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        checkAdminRole();
    }, []);

    const checkAdminRole = async () => {
        try {
            // Kiểm tra từ SecureStore trước
            const userInfoStr = await SecureStore.getItemAsync("userInfo");
            console.log("UserInfo from SecureStore:", userInfoStr);
            
            if (userInfoStr) {
                const userInfo = JSON.parse(userInfoStr);
                console.log("Parsed userInfo:", userInfo);
                let role = userInfo.role || userInfo.Role;
                console.log("Role from SecureStore:", role);
                
                // Nếu không có role trong SecureStore, lấy từ API
                if (!role) {
                    const userId = await getUserId();
                    if (userId) {
                        const res = await layThongTinTaiKhoan(Number(userId));
                        if (res.success && res.data) {
                            // Kiểm tra idLoaiTaiKhoan từ API
                            // Nếu idLoaiTaiKhoan = 1 thì là Admin
                            const idLoaiTaiKhoan = (res.data as any).idLoaiTaiKhoan;
                            console.log("idLoaiTaiKhoan from API:", idLoaiTaiKhoan);
                            role = idLoaiTaiKhoan === 1 ? "Admin" : "User";
                            
                            // Cập nhật lại SecureStore
                            await SecureStore.setItemAsync("userInfo", JSON.stringify({
                                ...userInfo,
                                role: role
                            }));
                        }
                    }
                }
                
                console.log("Final Role:", role);
                console.log("Is Admin?", role === "Admin");
                
                if (role === "Admin") {
                    setIsAdmin(true);
                } else {
                    // Không phải admin, quay về màn hình chính
                    console.log("Không phải Admin, redirect về inapp. Role hiện tại:", role);
                    navigation.navigate("inapp");
                }
            } else {
                // Chưa đăng nhập, quay về login
                console.log("Chưa có userInfo, redirect về login");
                navigation.navigate("auth", { screen: "login" });
            }
        } catch (error) {
            console.error("Lỗi khi kiểm tra role:", error);
            navigation.navigate("auth", { screen: "login" });
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#007AFF" />
                    <Text style={styles.loadingText}>Đang kiểm tra quyền truy cập...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (!isAdmin) {
        return null; // Đã redirect ở trên
    }

    const menuItems = [
        {
            id: "products",
            title: "Quản lý sản phẩm",
            icon: "cube-outline",
            color: "#007AFF",
            screen: "AdminProduct",
        },
        {
            id: "categories",
            title: "Quản lý danh mục",
            icon: "folder-outline",
            color: "#34C759",
            screen: "AdminCategory",
        },
        {
            id: "vouchers",
            title: "Quản lý phiếu giảm giá",
            icon: "ticket-outline",
            color: "#FF9500",
            screen: "AdminVoucher",
        },
        {
            id: "orders",
            title: "Quản lý đơn hàng",
            icon: "receipt-outline",
            color: "#5856D6",
            screen: "AdminOrder",
        },
        {
            id: "statistics",
            title: "Thống kê",
            icon: "stats-chart-outline",
            color: "#FF2D55",
            screen: "AdminStatistics",
        },
        {
            id: "favorites",
            title: "Sản phẩm yêu thích",
            icon: "heart-outline",
            color: "#FF3B30",
            screen: "AdminFavorite",
        },
    ];

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Quản trị hệ thống</Text>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons name="arrow-back" size={24} color="#333" />
                </TouchableOpacity>
            </View>

            {/* Menu Grid */}
            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                <View style={styles.menuGrid}>
                    {menuItems.map((item) => (
                        <TouchableOpacity
                            key={item.id}
                            style={styles.menuItem}
                            onPress={() => navigation.navigate(item.screen)}
                        >
                            <View style={[styles.iconContainer, { backgroundColor: `${item.color}20` }]}>
                                <Ionicons name={item.icon as any} size={32} color={item.color} />
                            </View>
                            <Text style={styles.menuTitle}>{item.title}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f5f5f5",
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    loadingText: {
        marginTop: 10,
        color: "#666",
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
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
    backButton: {
        position: "absolute",
        left: 15,
        padding: 5,
    },
    scrollView: {
        flex: 1,
    },
    menuGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        padding: 15,
        gap: 15,
    },
    menuItem: {
        width: "47%",
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 20,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    iconContainer: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12,
    },
    menuTitle: {
        fontSize: 14,
        fontWeight: "600",
        color: "#333",
        textAlign: "center",
    },
});

