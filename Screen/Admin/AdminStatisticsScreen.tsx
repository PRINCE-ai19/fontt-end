import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { layDoanhThuTheoThang, layThongKeTongQuan, DoanhThuThang, ThongKeOverview } from "../../Data/repositories/ThongKe";

export default function AdminStatisticsScreen() {
    const navigation = useNavigation<any>();
    const [loading, setLoading] = useState(true);
    const [overview, setOverview] = useState<ThongKeOverview | null>(null);
    const [revenue, setRevenue] = useState<DoanhThuThang[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        setError(null);
        try {
            const [ov, rev] = await Promise.all([
                layThongKeTongQuan(),
                layDoanhThuTheoThang(6),
            ]);

            if (ov.success && ov.data) {
                setOverview(ov.data);
            } else {
                setError(ov.message || "Không thể tải thống kê tổng quan");
            }

            if (rev.success && rev.data) {
                setRevenue(rev.data);
            }
        } catch (e: any) {
            setError("Không thể tải dữ liệu, vui lòng thử lại");
        } finally {
            setLoading(false);
        }
    };

    const maxRevenue = useMemo(() => {
        if (!revenue || revenue.length === 0) return 0;
        return Math.max(...revenue.map((r) => r.doanhThu));
    }, [revenue]);

    const renderStatCard = (label: string, value: string | number, icon: any, color: string) => (
        <View style={styles.card}>
            <View style={[styles.cardIcon, { backgroundColor: color + "15" }]}>
                <Ionicons name={icon} size={22} color={color} />
            </View>
            <Text style={styles.cardValue}>{value}</Text>
            <Text style={styles.cardLabel}>{label}</Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Thống kê</Text>
            </View>

            <ScrollView style={styles.scrollView} contentContainerStyle={{ padding: 16 }}>
                {loading && (
                    <View style={styles.loadingBox}>
                        <ActivityIndicator size="large" color="#007AFF" />
                        <Text style={{ marginTop: 8 }}>Đang tải thống kê...</Text>
                    </View>
                )}

                {!loading && error && (
                    <View style={styles.errorBox}>
                        <Ionicons name="alert-circle-outline" size={22} color="#ff4d4f" />
                        <Text style={styles.errorText}>{error}</Text>
                        <TouchableOpacity onPress={loadData} style={styles.retryButton}>
                            <Text style={styles.retryText}>Thử lại</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {!loading && !error && overview && (
                    <>
                        <Text style={styles.sectionTitle}>Tổng quan</Text>
                        <View style={styles.cardGrid}>
                            {renderStatCard("Doanh thu", `${overview.tongDoanhThu.toLocaleString("vi-VN")} ₫`, "cash-outline", "#ff6600")}
                            {renderStatCard("Đơn hàng", overview.tongDonHang, "receipt-outline", "#007bff")}
                            {renderStatCard("Sản phẩm", overview.tongSanPham, "cube-outline", "#28a745")}
                            {renderStatCard("Người dùng", overview.tongNguoiDung, "people-outline", "#6f42c1")}
                        </View>

                        <Text style={styles.sectionTitle}>Đơn hàng</Text>
                        <View style={styles.rowCards}>
                            {renderStatCard("Mới hôm nay", overview.donHangHomNay, "today-outline", "#ff9800")}
                            {renderStatCard("Chờ xử lý", overview.donHangChoXuLy, "time-outline", "#ff4d4f")}
                            {renderStatCard("Đang giao", overview.donHangDangGiao, "bicycle-outline", "#17a2b8")}
                            {renderStatCard("Đã giao", overview.donHangDaGiao, "checkmark-done-outline", "#28a745")}
                        </View>

                        <Text style={styles.sectionTitle}>Tăng trưởng</Text>
                        <View style={styles.growthBox}>
                            <View style={styles.growthRow}>
                                <Text style={styles.growthLabel}>Tháng này</Text>
                                <Text style={styles.growthValue}>{overview.doanhThuThangNay.toLocaleString("vi-VN")} ₫</Text>
                            </View>
                            <View style={styles.growthRow}>
                                <Text style={styles.growthLabel}>Tháng trước</Text>
                                <Text style={styles.growthSubValue}>{overview.doanhThuThangTruoc.toLocaleString("vi-VN")} ₫</Text>
                            </View>
                            <View style={styles.growthRow}>
                                <Text style={styles.growthLabel}>Tăng trưởng</Text>
                                <Text style={[styles.growthChange, { color: overview.tangTruong >= 0 ? "#28a745" : "#ff4d4f" }]}>
                                    {overview.tangTruong >= 0 ? "+" : ""}
                                    {overview.tangTruong.toFixed(1)}%
                                </Text>
                            </View>
                        </View>

                        <Text style={styles.sectionTitle}>Doanh thu theo tháng</Text>
                        <View style={styles.chartBox}>
                            {revenue.length === 0 && (
                                <Text style={styles.emptyText}>Chưa có dữ liệu doanh thu</Text>
                            )}
                            {revenue.map((item) => {
                                const widthPercent = maxRevenue > 0 ? Math.max((item.doanhThu / maxRevenue) * 100, 5) : 0;
                                return (
                                    <View key={item.thang} style={styles.barRow}>
                                        <Text style={styles.barLabel}>{item.thang}</Text>
                                        <View style={styles.barWrapper}>
                                            <View style={[styles.barFill, { width: `${widthPercent}%` }]} />
                                        </View>
                                        <Text style={styles.barValue}>{item.doanhThu.toLocaleString("vi-VN")} ₫</Text>
                                    </View>
                                );
                            })}
                        </View>

                        <Text style={styles.sectionTitle}>Top sản phẩm bán chạy</Text>
                        <View style={styles.topList}>
                            {overview.topSanPham && overview.topSanPham.length > 0 ? (
                                overview.topSanPham.map((sp, idx) => (
                                    <View key={`${sp.sanPhamId}-${idx}`} style={styles.topItem}>
                                        <View style={styles.topLeft}>
                                            <View style={styles.topBadge}>
                                                <Text style={styles.topBadgeText}>{idx + 1}</Text>
                                            </View>
                                            <View>
                                                <Text style={styles.topName}>{sp.tenSanPham || "Không tên"}</Text>
                                                <Text style={styles.topSub}>Đã bán: {sp.soLuongBan}</Text>
                                            </View>
                                        </View>
                                        <Text style={styles.topValue}>{sp.doanhThu.toLocaleString("vi-VN")} ₫</Text>
                                    </View>
                                ))
                            ) : (
                                <Text style={styles.emptyText}>Chưa có dữ liệu</Text>
                            )}
                        </View>
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f5f5f5",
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
        padding: 5,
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
    loadingBox: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 16,
        alignItems: "center",
        marginTop: 10,
    },
    errorBox: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 16,
        marginTop: 10,
        borderWidth: 1,
        borderColor: "#ffcccc",
        alignItems: "center",
    },
    errorText: {
        color: "#ff4d4f",
        marginTop: 6,
        textAlign: "center",
    },
    retryButton: {
        marginTop: 10,
        paddingHorizontal: 14,
        paddingVertical: 8,
        backgroundColor: "#007AFF",
        borderRadius: 8,
    },
    retryText: {
        color: "#fff",
        fontWeight: "600",
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#333",
        marginTop: 10,
        marginBottom: 8,
    },
    cardGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
    },
    rowCards: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
    },
    card: {
        backgroundColor: "#fff",
        width: "48%",
        borderRadius: 12,
        padding: 14,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2,
    },
    cardIcon: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 8,
    },
    cardValue: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#111",
    },
    cardLabel: {
        fontSize: 13,
        color: "#666",
        marginTop: 2,
    },
    growthBox: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 14,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2,
        marginBottom: 12,
    },
    growthRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 6,
    },
    growthLabel: { color: "#666", fontSize: 14 },
    growthValue: { color: "#111", fontWeight: "700", fontSize: 16 },
    growthSubValue: { color: "#666", fontWeight: "600" },
    growthChange: { fontWeight: "700", fontSize: 16 },
    chartBox: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 14,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2,
        marginBottom: 12,
    },
    barRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 8,
    },
    barLabel: { width: 70, color: "#555", fontSize: 13 },
    barWrapper: {
        flex: 1,
        height: 12,
        backgroundColor: "#f2f2f2",
        borderRadius: 8,
        overflow: "hidden",
        marginHorizontal: 10,
    },
    barFill: {
        height: "100%",
        backgroundColor: "#4caf50",
    },
    barValue: { color: "#111", fontSize: 12, width: 110, textAlign: "right" },
    topList: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2,
        marginBottom: 20,
    },
    topItem: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#f0f0f0",
    },
    topLeft: { flexDirection: "row", alignItems: "center" },
    topBadge: {
        width: 28,
        height: 28,
        borderRadius: 8,
        backgroundColor: "#f5f5f5",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 10,
    },
    topBadgeText: { fontWeight: "700", color: "#444" },
    topName: { fontWeight: "600", color: "#111", maxWidth: 180 },
    topSub: { color: "#777", fontSize: 12, marginTop: 2 },
    topValue: { fontWeight: "700", color: "#ff6600" },
    emptyText: { color: "#999", textAlign: "center" },
});

