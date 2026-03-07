import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
    TouchableOpacity,
    Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { getUserId } from "../../Data/repositories/GioHang";
import { layDonHangTheoTaiKhoan, DonHang } from "../../Data/repositories/DonHang";
import ReviewForm from "../../components/ReviewForm";

export default function OrderHistoryScreen() {
    const navigation = useNavigation<any>();
    const [loading, setLoading] = useState(true);
    const [donHangs, setDonHangs] = useState<DonHang[]>([]);
    const [taiKhoanId, setTaiKhoanId] = useState<number | null>(null);
    const [reviewModalVisible, setReviewModalVisible] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<{
        sanPhamId: number;
        tenSanPham: string;
    } | null>(null);

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        try {
            const id = await getUserId();
            if (id) {
                const userId = Number(id);
                setTaiKhoanId(userId);
                console.log("Loading orders for userId:", userId);
                const res = await layDonHangTheoTaiKhoan(userId);
                console.log("Order response:", res);
                if (res.success && res.data) {
                    setDonHangs(res.data);
                } else {
                    console.warn("Failed to load orders:", res.message);
                }
            } else {
                console.warn("No user ID found");
            }
        } catch (error: any) {
            console.error("Lỗi khi load đơn hàng:", error);
            console.error("Error details:", error.response?.data);
            console.error("Error status:", error.response?.status);
            console.error("Error URL:", error.config?.url);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (trangThai?: string) => {
        switch (trangThai?.toLowerCase()) {
            case "đã hủy":
                return "#ff3040";
            case "đã giao":
            case "đã hoàn thành":
                return "#4caf50";
            case "đang giao":
                return "#ff9800";
            case "đang xử lý":
            case "chờ xử lý":
                return "#2196f3";
            default:
                return "#666";
        }
    };

    const formatDate = (dateString?: string) => {
        if (!dateString) return "";
        const date = new Date(dateString);
        const day = date.getDate();
        const month = date.getMonth() + 1;
        const year = date.getFullYear();
        const hours = date.getHours().toString().padStart(2, "0");
        const minutes = date.getMinutes().toString().padStart(2, "0");
        return `${day}/${month}/${year} ${hours}:${minutes}`;
    };

    const formatCurrency = (amount?: number) => {
        if (!amount) return "0 ₫";
        return amount.toLocaleString("vi-VN") + " ₫";
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={{ marginTop: 10 }}>Đang tải đơn hàng...</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons name="arrow-back" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Đơn hàng của tôi</Text>
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {donHangs.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="receipt-outline" size={80} color="#ccc" />
                        <Text style={styles.emptyText}>Chưa có đơn hàng nào</Text>
                    </View>
                ) : (
                    donHangs.map((donHang) => (
                        <View key={donHang.id} style={styles.orderCard}>
                            {/* Header đơn hàng */}
                            <View style={styles.orderHeader}>
                                <View>
                                    <Text style={styles.orderId}>Đơn hàng #{donHang.id}</Text>
                                    <Text style={styles.orderDate}>
                                        {formatDate(donHang.ngayDat)}
                                    </Text>
                                </View>
                                <View
                                    style={[
                                        styles.statusBadge,
                                        { backgroundColor: getStatusColor(donHang.trangThai) + "20" },
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.statusText,
                                            { color: getStatusColor(donHang.trangThai) },
                                        ]}
                                    >
                                        {donHang.trangThai || "Chưa xác định"}
                                    </Text>
                                </View>
                            </View>

                            {/* Danh sách sản phẩm */}
                            <View style={styles.productsContainer}>
                                {donHang.chiTietDonHangs?.map((chiTiet, index) => (
                                    <View key={chiTiet.id || index} style={styles.productItem}>
                                        {chiTiet.sanPham?.hinhAnhDaiDien ? (
                                            <Image
                                                source={{
                                                    uri: chiTiet.sanPham.hinhAnhDaiDien,
                                                }}
                                                style={styles.productImage}
                                            />
                                        ) : (
                                            <View style={[styles.productImage, styles.placeholderImage]}>
                                                <Ionicons name="image-outline" size={30} color="#ccc" />
                                            </View>
                                        )}
                                        <View style={styles.productInfo}>
                                            <Text style={styles.productName} numberOfLines={2}>
                                                {chiTiet.sanPham?.tenSanPham || "Sản phẩm"}
                                            </Text>
                                            <Text style={styles.productBrand}>
                                                {chiTiet.sanPham?.thuongHieu || ""}
                                            </Text>
                                            <View style={styles.productDetails}>
                                                <Text style={styles.productQuantity}>
                                                    Số lượng: {chiTiet.soLuong || 0}
                                                </Text>
                                                <Text style={styles.productPrice}>
                                                    {formatCurrency(chiTiet.donGia)}
                                                </Text>
                                            </View>
                                            {taiKhoanId && chiTiet.sanPhamId && (
                                                <TouchableOpacity
                                                    style={styles.reviewButton}
                                                    onPress={() => {
                                                        setSelectedProduct({
                                                            sanPhamId: chiTiet.sanPhamId!,
                                                            tenSanPham: chiTiet.sanPham?.tenSanPham || "Sản phẩm",
                                                        });
                                                        setReviewModalVisible(true);
                                                    }}
                                                >
                                                    <Ionicons name="star-outline" size={16} color="#007AFF" />
                                                    <Text style={styles.reviewButtonText}>Đánh giá</Text>
                                                </TouchableOpacity>
                                            )}
                                        </View>
                                    </View>
                                ))}
                            </View>

                            {/* Tổng tiền và thông tin */}
                            <View style={styles.orderFooter}>
                                <View style={styles.totalContainer}>
                                    <Text style={styles.totalLabel}>Tổng tiền:</Text>
                                    <Text style={styles.totalAmount}>
                                        {formatCurrency(donHang.tongTien)}
                                    </Text>
                                </View>
                                {donHang.diaChiGiao && (
                                    <View style={styles.addressContainer}>
                                        <Ionicons name="location-outline" size={16} color="#666" />
                                        <Text style={styles.addressText} numberOfLines={2}>
                                            {donHang.diaChiGiao}
                                        </Text>
                                    </View>
                                )}
                                {donHang.phuongThucThanhToan !== undefined && (
                                    <View style={styles.paymentMethod}>
                                        <Ionicons
                                            name={donHang.phuongThucThanhToan ? "card" : "cash"}
                                            size={16}
                                            color="#666"
                                        />
                                        <Text style={styles.paymentText}>
                                            {donHang.phuongThucThanhToan
                                                ? "Thanh toán online"
                                                : "Thanh toán khi nhận hàng"}
                                        </Text>
                                    </View>
                                )}
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>

            {/* Review Form Modal */}
            {taiKhoanId && selectedProduct && (
                <ReviewForm
                    visible={reviewModalVisible}
                    onClose={() => {
                        setReviewModalVisible(false);
                        setSelectedProduct(null);
                    }}
                    taiKhoanId={taiKhoanId}
                    sanPhamId={selectedProduct.sanPhamId}
                    tenSanPham={selectedProduct.tenSanPham}
                    onSuccess={() => {
                        // Có thể reload đơn hàng nếu cần
                    }}
                />
            )}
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
    header: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fff",
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#e0e0e0",
    },
    backButton: {
        marginRight: 15,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#333",
    },
    scrollView: {
        flex: 1,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingVertical: 100,
    },
    emptyText: {
        marginTop: 20,
        fontSize: 16,
        color: "#999",
    },
    orderCard: {
        backgroundColor: "#fff",
        margin: 15,
        borderRadius: 10,
        padding: 15,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    orderHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 15,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#e0e0e0",
    },
    orderId: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#333",
    },
    orderDate: {
        fontSize: 12,
        color: "#666",
        marginTop: 4,
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 15,
    },
    statusText: {
        fontSize: 12,
        fontWeight: "600",
    },
    productsContainer: {
        marginBottom: 15,
    },
    productItem: {
        flexDirection: "row",
        marginBottom: 12,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#f0f0f0",
    },
    productImage: {
        width: 80,
        height: 80,
        borderRadius: 8,
        backgroundColor: "#f0f0f0",
        marginRight: 12,
    },
    placeholderImage: {
        justifyContent: "center",
        alignItems: "center",
    },
    productInfo: {
        flex: 1,
    },
    productName: {
        fontSize: 14,
        fontWeight: "600",
        color: "#333",
        marginBottom: 4,
    },
    productBrand: {
        fontSize: 12,
        color: "#999",
        marginBottom: 8,
    },
    productDetails: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    productQuantity: {
        fontSize: 12,
        color: "#666",
    },
    productPrice: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#ff6600",
    },
    reviewButton: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 8,
        paddingVertical: 6,
        paddingHorizontal: 12,
        backgroundColor: "#e3f2fd",
        borderRadius: 6,
        alignSelf: "flex-start",
        gap: 4,
    },
    reviewButtonText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#007AFF",
    },
    orderFooter: {
        paddingTop: 15,
        borderTopWidth: 1,
        borderTopColor: "#e0e0e0",
    },
    totalContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: "600",
        color: "#333",
    },
    totalAmount: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#ff6600",
    },
    addressContainer: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginTop: 8,
        padding: 8,
        backgroundColor: "#f9f9f9",
        borderRadius: 6,
    },
    addressText: {
        flex: 1,
        fontSize: 12,
        color: "#666",
        marginLeft: 8,
    },
    paymentMethod: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 8,
        padding: 8,
        backgroundColor: "#f9f9f9",
        borderRadius: 6,
    },
    paymentText: {
        fontSize: 12,
        color: "#666",
        marginLeft: 8,
    },
});

