import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { getUserId } from "../../Data/repositories/GioHang";
import {
    layPhieuGiamGiaTheoTaiKhoan,
    layPhieuGiamGiaCoSan,
    nhanPhieuGiamGia,
    TaiKhoanPhieuGiamGia,
    PhieuGiamGia,
} from "../../Data/repositories/PhieuGiamGia";

export default function VoucherScreen() {
    const navigation = useNavigation<any>();
    const [loading, setLoading] = useState(true);
    const [taiKhoanId, setTaiKhoanId] = useState<number | null>(null);
    const [myVouchers, setMyVouchers] = useState<TaiKhoanPhieuGiamGia[]>([]);
    const [availableVouchers, setAvailableVouchers] = useState<PhieuGiamGia[]>([]);
    const [activeTab, setActiveTab] = useState<"my" | "available">("my");
    const [claimingId, setClaimingId] = useState<number | null>(null);

    useFocusEffect(
        React.useCallback(() => {
            loadData();
        }, [])
    );

    const loadData = async () => {
        try {
            const id = await getUserId();
            if (id) {
                const userId = Number(id);
                setTaiKhoanId(userId);
                await Promise.all([
                    loadMyVouchers(userId),
                    loadAvailableVouchers(),
                ]);
            } else {
                setLoading(false);
            }
        } catch (error) {
            console.error("Lỗi khi load dữ liệu:", error);
            setLoading(false);
        }
    };

    const loadMyVouchers = async (userId: number) => {
        try {
            const res = await layPhieuGiamGiaTheoTaiKhoan(userId);
            if (res.success && res.data) {
                setMyVouchers(res.data);
            }
        } catch (error) {
            console.error("Lỗi khi load phiếu của tôi:", error);
        } finally {
            setLoading(false);
        }
    };

    const loadAvailableVouchers = async () => {
        try {
            const res = await layPhieuGiamGiaCoSan();
            if (res.success && res.data) {
                setAvailableVouchers(res.data);
            }
        } catch (error) {
            console.error("Lỗi khi load phiếu có sẵn:", error);
        }
    };

    const handleClaimVoucher = async (phieuGiamGiaId: number) => {
        if (!taiKhoanId) {
            Alert.alert("Lỗi", "Vui lòng đăng nhập để nhận phiếu giảm giá");
            return;
        }

        setClaimingId(phieuGiamGiaId);
        try {
            const res = await nhanPhieuGiamGia(taiKhoanId, phieuGiamGiaId);
            if (res.success) {
                Alert.alert("Thành công", res.message || "Đã nhận phiếu giảm giá thành công", [
                    {
                        text: "OK",
                        onPress: () => {
                            loadData();
                        },
                    },
                ]);
            } else {
                Alert.alert("Lỗi", res.message || "Không thể nhận phiếu giảm giá");
            }
        } catch (error) {
            console.error("Lỗi khi nhận phiếu:", error);
            Alert.alert("Lỗi", "Đã xảy ra lỗi khi nhận phiếu giảm giá");
        } finally {
            setClaimingId(null);
        }
    };

    const formatDate = (dateString: string) => {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString("vi-VN", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
            });
        } catch {
            return dateString;
        }
    };

    const formatDiscount = (giaTriGiam: number, kieuGiam: string) => {
        if (kieuGiam === "PhanTram" || kieuGiam === "phần trăm") {
            return `${giaTriGiam}%`;
        }
        return `${giaTriGiam.toLocaleString("vi-VN")}đ`;
    };

    const isVoucherExpired = (ngayKetThuc: string) => {
        try {
            const endDate = new Date(ngayKetThuc);
            return endDate < new Date();
        } catch {
            return false;
        }
    };

    const renderMyVoucher = (voucher: TaiKhoanPhieuGiamGia) => {
        const { phieuGiamGia, daSuDung, ngaySuDung } = voucher;
        const expired = isVoucherExpired(phieuGiamGia.ngayKetThuc);
        const used = daSuDung === true;

        return (
            <View
                key={voucher.id}
                style={[
                    styles.voucherCard,
                    (expired || used) && styles.voucherCardDisabled,
                ]}
            >
                <View style={styles.voucherLeft}>
                    <View style={styles.voucherDiscount}>
                        <Text style={styles.discountValue}>
                            {formatDiscount(phieuGiamGia.giaTriGiam, phieuGiamGia.kieuGiam)}
                        </Text>
                        <Text style={styles.discountLabel}>GIẢM GIÁ</Text>
                    </View>
                </View>
                <View style={styles.voucherRight}>
                    <Text style={styles.voucherCode}>{phieuGiamGia.maPhieu}</Text>
                    {phieuGiamGia.moTa && (
                        <Text style={styles.voucherDescription} numberOfLines={2}>
                            {phieuGiamGia.moTa}
                        </Text>
                    )}
                    <Text style={styles.voucherDate}>
                        HSD: {formatDate(phieuGiamGia.ngayKetThuc)}
                    </Text>
                    {used && (
                        <View style={styles.statusBadge}>
                            <Text style={styles.statusText}>Đã sử dụng</Text>
                        </View>
                    )}
                    {expired && !used && (
                        <View style={[styles.statusBadge, styles.expiredBadge]}>
                            <Text style={styles.statusText}>Hết hạn</Text>
                        </View>
                    )}
                    {!expired && !used && (
                        <View style={[styles.statusBadge, styles.availableBadge]}>
                            <Text style={styles.statusText}>Có thể dùng</Text>
                        </View>
                    )}
                </View>
            </View>
        );
    };

    const renderAvailableVoucher = (voucher: PhieuGiamGia) => {
        const expired = isVoucherExpired(voucher.ngayKetThuc);
        const hasQuantity = voucher.soLuong > 0;

        return (
            <View
                key={voucher.id}
                style={[
                    styles.voucherCard,
                    (!hasQuantity || expired) && styles.voucherCardDisabled,
                ]}
            >
                <View style={styles.voucherLeft}>
                    <View style={styles.voucherDiscount}>
                        <Text style={styles.discountValue}>
                            {formatDiscount(voucher.giaTriGiam, voucher.kieuGiam)}
                        </Text>
                        <Text style={styles.discountLabel}>GIẢM GIÁ</Text>
                    </View>
                </View>
                <View style={styles.voucherRight}>
                    <Text style={styles.voucherCode}>{voucher.maPhieu}</Text>
                    {voucher.moTa && (
                        <Text style={styles.voucherDescription} numberOfLines={2}>
                            {voucher.moTa}
                        </Text>
                    )}
                    <Text style={styles.voucherDate}>
                        HSD: {formatDate(voucher.ngayKetThuc)}
                    </Text>
                    {hasQuantity && !expired ? (
                        <TouchableOpacity
                            style={[
                                styles.claimButton,
                                claimingId === voucher.id && styles.claimButtonDisabled,
                            ]}
                            onPress={() => handleClaimVoucher(voucher.id)}
                            disabled={claimingId === voucher.id || !taiKhoanId}
                        >
                            {claimingId === voucher.id ? (
                                <ActivityIndicator size="small" color="#fff" />
                            ) : (
                                <Text style={styles.claimButtonText}>Nhận ngay</Text>
                            )}
                        </TouchableOpacity>
                    ) : (
                        <View style={styles.statusBadge}>
                            <Text style={styles.statusText}>
                                {expired ? "Hết hạn" : "Hết số lượng"}
                            </Text>
                        </View>
                    )}
                </View>
            </View>
        );
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#007AFF" />
                    <Text style={styles.loadingText}>Đang tải...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons name="arrow-back" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Phiếu giảm giá</Text>
                <View style={styles.backButton} />
            </View>

            {/* Tabs */}
            <View style={styles.tabContainer}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === "my" && styles.activeTab]}
                    onPress={() => setActiveTab("my")}
                >
                    <Text
                        style={[
                            styles.tabText,
                            activeTab === "my" && styles.activeTabText,
                        ]}
                    >
                        Phiếu của tôi
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === "available" && styles.activeTab]}
                    onPress={() => setActiveTab("available")}
                >
                    <Text
                        style={[
                            styles.tabText,
                            activeTab === "available" && styles.activeTabText,
                        ]}
                    >
                        Có thể nhận
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Content */}
            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {activeTab === "my" ? (
                    <>
                        {myVouchers.length === 0 ? (
                            <View style={styles.emptyContainer}>
                                <Ionicons name="ticket-outline" size={64} color="#ccc" />
                                <Text style={styles.emptyText}>Bạn chưa có phiếu giảm giá nào</Text>
                                <Text style={styles.emptySubText}>
                                    Hãy xem các phiếu có thể nhận ở tab "Có thể nhận"
                                </Text>
                            </View>
                        ) : (
                            <View style={styles.voucherList}>
                                {myVouchers.map((voucher) => renderMyVoucher(voucher))}
                            </View>
                        )}
                    </>
                ) : (
                    <>
                        {availableVouchers.length === 0 ? (
                            <View style={styles.emptyContainer}>
                                <Ionicons name="ticket-outline" size={64} color="#ccc" />
                                <Text style={styles.emptyText}>Hiện tại không có phiếu giảm giá nào</Text>
                            </View>
                        ) : (
                            <View style={styles.voucherList}>
                                {availableVouchers.map((voucher) => renderAvailableVoucher(voucher))}
                            </View>
                        )}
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
        justifyContent: "space-between",
        backgroundColor: "#fff",
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#e0e0e0",
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: "center",
        alignItems: "center",
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#333",
    },
    tabContainer: {
        flexDirection: "row",
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderBottomColor: "#e0e0e0",
    },
    tab: {
        flex: 1,
        paddingVertical: 15,
        alignItems: "center",
        borderBottomWidth: 2,
        borderBottomColor: "transparent",
    },
    activeTab: {
        borderBottomColor: "#007AFF",
    },
    tabText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#666",
    },
    activeTabText: {
        color: "#007AFF",
    },
    scrollView: {
        flex: 1,
    },
    voucherList: {
        padding: 15,
        gap: 15,
    },
    voucherCard: {
        flexDirection: "row",
        backgroundColor: "#fff",
        borderRadius: 12,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    voucherCardDisabled: {
        opacity: 0.6,
    },
    voucherLeft: {
        width: 100,
        backgroundColor: "#ff6600",
        justifyContent: "center",
        alignItems: "center",
        padding: 10,
    },
    voucherDiscount: {
        alignItems: "center",
    },
    discountValue: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#fff",
    },
    discountLabel: {
        fontSize: 10,
        fontWeight: "600",
        color: "#fff",
        marginTop: 4,
    },
    voucherRight: {
        flex: 1,
        padding: 15,
        justifyContent: "space-between",
    },
    voucherCode: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 5,
    },
    voucherDescription: {
        fontSize: 13,
        color: "#666",
        marginBottom: 8,
    },
    voucherDate: {
        fontSize: 12,
        color: "#999",
        marginBottom: 8,
    },
    claimButton: {
        backgroundColor: "#007AFF",
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 6,
        alignSelf: "flex-start",
    },
    claimButtonDisabled: {
        opacity: 0.6,
    },
    claimButtonText: {
        color: "#fff",
        fontSize: 14,
        fontWeight: "600",
    },
    statusBadge: {
        backgroundColor: "#e0e0e0",
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 4,
        alignSelf: "flex-start",
    },
    expiredBadge: {
        backgroundColor: "#ffcccc",
    },
    availableBadge: {
        backgroundColor: "#ccffcc",
    },
    statusText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#333",
    },
    emptyContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 40,
        minHeight: 400,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#666",
        marginTop: 20,
        textAlign: "center",
    },
    emptySubText: {
        fontSize: 14,
        color: "#999",
        marginTop: 8,
        textAlign: "center",
    },
});

