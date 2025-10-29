import React, { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, ActivityIndicator, Image, TouchableOpacity, FlatList, Alert, } from "react-native";
import { capNhatSoLuong, GioHangItem, xemChiTietGioHang, xoaSanPham, xoaTatCa, getUserId, } from "../../Data/repositories/GioHang";
import { useFocusEffect, useNavigation } from "@react-navigation/native";


export default function CartScreen() {
    const [loading, setLoading] = useState(true);
    const [items, setItems] = useState<GioHangItem[]>([]);
    const [tongTien, setTongTien] = useState(0);
    const [taiKhoanId, setTaiKhoanId] = useState<number | null>(null);
    const navigation = useNavigation<any>();

    //  Load giỏ hàng
    const loadGioHang = useCallback(async (userId: number) => {
        console.log("🔹 Đang load giỏ hàng của user:", userId);
        setLoading(true);
        const result = await xemChiTietGioHang(userId);
        console.log(" Kết quả API:", result);

        if (result.success && result.data) {
            setItems(result.data);
            setTongTien(result.tongTien ?? 0);
        } else {
            Alert.alert("Lỗi", result.message || "Không thể tải giỏ hàng");
        }
        setLoading(false);
    }, []);

    //  Khi mở trang
    useEffect(() => {
        const fetchUser = async () => {
            const id = await getUserId();
            console.log(" getUserId() =", id);
            if (id) {
                setTaiKhoanId(Number(id));
                await loadGioHang(Number(id));
            } else {
                Alert.alert("Lỗi", "Không tìm thấy tài khoản, vui lòng đăng nhập lại.");
                setLoading(false);
            }
        };
        fetchUser();
    }, [loadGioHang]);

    //  Tăng số lượng
    const handleTang = async (item: GioHangItem) => {
        const newQuantity = item.soLuong + 1;

        updateLocalQuantity(item.chiTietId, newQuantity);
        setTongTien((prev) => prev + item.gia);
        const res = await capNhatSoLuong(item.chiTietId, newQuantity);
        if (!res.success) {
            Alert.alert("Lỗi", res.message);
            updateLocalQuantity(item.chiTietId, item.soLuong); // rollback
            setTongTien((prev) => prev - item.gia);
        }
    };

    useFocusEffect(
        useCallback(() => {
            if (taiKhoanId) {
                console.log(" Reload giỏ hàng khi quay lại");
                loadGioHang(taiKhoanId);
            }
        }, [taiKhoanId, loadGioHang])
    );

    //  Giảm số lượng
    const handleGiam = async (item: GioHangItem) => {
        if (item.soLuong <= 1) return;
        const newQuantity = item.soLuong - 1;
        updateLocalQuantity(item.chiTietId, newQuantity);
        setTongTien((prev) => prev - item.gia);
        const res = await capNhatSoLuong(item.chiTietId, newQuantity);
        if (!res.success) {
            Alert.alert("Lỗi", res.message);
            updateLocalQuantity(item.chiTietId, item.soLuong); // rollback
            setTongTien((prev) => prev + item.gia);
        }
    };

    //  Cập nhật local
    const updateLocalQuantity = (id: number, newQty: number) => {
        setItems((prev) =>
            prev.map((i) =>
                i.chiTietId === id ? { ...i, soLuong: newQty } : i
            )
        );
    };

    //  Xóa sản phẩm
    const handleXoa = async (id: number) => {
        const removed = items.find((i) => i.chiTietId === id);
        if (!removed) return;


        const updatedItems = items.filter((i) => i.chiTietId !== id);
        setItems(updatedItems);
        setTongTien(updatedItems.reduce((sum, i) => sum + i.gia * i.soLuong, 0));

        const res = await xoaSanPham(id);
        if (!res.success) {
            Alert.alert("Lỗi", res.message);
            setItems((prev) => [...prev, removed]);
            setTongTien(
                items.reduce((sum, i) => sum + i.gia * i.soLuong, 0)
            );
        }
    };

    //  Xóa tất cả
    const handleXoaTatCa = async () => {
        Alert.alert("Xác nhận", "Bạn có muốn xóa toàn bộ giỏ hàng?", [
            { text: "Hủy" },
            {
                text: "Xóa",
                style: "destructive",
                onPress: async () => {
                    const backup = [...items];
                    setItems([]);
                    setTongTien(0);
                    if (!taiKhoanId) return;

                    const res = await xoaTatCa(taiKhoanId);
                    if (!res.success) {
                        Alert.alert("Lỗi", res.message);
                        setItems(backup);
                        setTongTien(
                            backup.reduce((sum, i) => sum + i.gia * i.soLuong, 0)
                        );
                    }
                },
            },
        ]);
    };

    const handleThanhToan = () => {
        navigation.navigate("Pay", { taiKhoanId });

    }


    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#00bcd4" />
                <Text>Đang tải giỏ hàng...</Text>
            </View>
        );
    }

    if (!items.length) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>🛍 Giỏ hàng của bạn đang trống</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.header}>🛒 Giỏ hàng của bạn</Text>

            <FlatList
                data={items}
                keyExtractor={(item) => item.chiTietId.toString()}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <Image
                            source={{ uri: item.anhDaiDien || "https://via.placeholder.com/100" }}
                            style={styles.image}
                        />
                        <View style={styles.info}>
                            <Text style={styles.name}>{item.tenSanPham}</Text>
                            <Text style={styles.price}>
                                {(item.gia * item.soLuong).toLocaleString("vi-VN")}₫
                            </Text>
                            <View style={styles.quantityRow}>
                                <TouchableOpacity onPress={() => handleGiam(item)}>
                                    <Text style={styles.quantityButton}>-</Text>
                                </TouchableOpacity>
                                <Text style={styles.quantityText}>{item.soLuong}</Text>
                                <TouchableOpacity onPress={() => handleTang(item)}>
                                    <Text style={styles.quantityButton}>+</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                        <TouchableOpacity onPress={() => handleXoa(item.chiTietId)}>
                            <Text style={styles.delete}>🗑</Text>
                        </TouchableOpacity>


                    </View>
                )}
            />

            <View style={styles.footer}>
                <Text style={styles.total}>
                    Tổng tiền: {tongTien.toLocaleString("vi-VN")}₫
                </Text>

                <View style={{ flexDirection: "row", gap: 10 }}>
                    <TouchableOpacity style={styles.clearBtn} onPress={handleXoaTatCa}>
                        <Text style={{ color: "#fff", fontWeight: "600" }}>Xóa tất cả</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.payBtn} onPress={handleThanhToan}>
                        <Text style={{ color: "#fff", fontWeight: "700" }}>🧾 Thanh toán</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 15, backgroundColor: "#f5f5f5" },
    header: { fontSize: 22, fontWeight: "bold", marginBottom: 15 },
    loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
    emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
    emptyText: { fontSize: 18, color: "#666" },
    card: {
        flexDirection: "row",
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 10,
        marginBottom: 10,
        alignItems: "center",
    },
    image: { width: 80, height: 80, borderRadius: 8 },
    info: { flex: 1, marginLeft: 10 },
    name: { fontSize: 16, fontWeight: "600" },
    price: { color: "#ff3b30", fontWeight: "bold", marginTop: 4 },
    quantityRow: { flexDirection: "row", alignItems: "center", marginTop: 6 },
    quantityButton: {
        fontSize: 20,
        width: 30,
        textAlign: "center",
        backgroundColor: "#ddd",
        borderRadius: 5,
    },
    quantityText: { marginHorizontal: 8, fontSize: 16 },
    delete: { fontSize: 22, color: "#ff3b30" },
    footer: {
        marginTop: 10,
        padding: 10,
        backgroundColor: "#fff",
        borderRadius: 10,
        alignItems: "center",
    },
    total: { fontSize: 18, fontWeight: "700" },
    clearBtn: {
        backgroundColor: "#ff3b30",
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 8,
        marginTop: 8,
    },
    payBtn: {
        backgroundColor: "#00b894",
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 8,
    },
});
