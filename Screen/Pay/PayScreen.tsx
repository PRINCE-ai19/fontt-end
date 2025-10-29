import { useEffect, useState } from "react";
import { View, StyleSheet, Text, FlatList, Image, TouchableOpacity, Alert, ActivityIndicator, TextInput, ScrollView, Linking, } from "react-native";
import { ApiResponse, XemThanhToan } from "../../Data/repositories/ThanhToan";
import { DatHang } from "../../Data/repositories/DatHangThanhToan";
import * as signalR from "@microsoft/signalr";



export default function PayScreen({ route, navigation }: any) {

    const { taiKhoanId } = route.params;
    const [loading, setLoading] = useState(true);
    const [thanhToanData, setThanhToanData] = useState<ApiResponse | null>(null);
    const [diaChiGiao, setDiaChiGiao] = useState("");
    const [ghiChu, setGhiChu] = useState("");
    const [phuongThuc, setPhuongThuc] = useState<number>(1); // 0: Tiền mặt, 1: Chuyển khoản
    const [showModal, setShowModal] = useState(false);

    const Url = "https://karter-ungreened-armanda.ngrok-free.dev/hubs/notify"
    useEffect(() => {
        const loadData = async () => {
            try {
                const data = await XemThanhToan(taiKhoanId);
                if (data.success) setThanhToanData(data);
                else Alert.alert("Thông báo", data.message);
            } catch (e) {
                Alert.alert("Lỗi", "Không thể tải dữ liệu thanh toán.");
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [taiKhoanId]);

    const handleDatHang = async () => {
        if (!diaChiGiao.trim()) {
            Alert.alert("Lỗi", "Vui lòng nhập địa chỉ giao hàng.");
            return;
        }

        try {
            const result = await DatHang({
                taiKhoanId,
                diaChiGiao,
                ghiChu,
                payment: phuongThuc,
            });

            if (result.statusCode === 201) {
                const groupState = result.state;
                // Chuẩn bị access token (nếu backend yêu cầu Bearer)
                const SecureStore = require("expo-secure-store");
                const connection = new signalR.HubConnectionBuilder()
                    .withUrl(Url, {
                        // Để server tự thương lượng transport; tránh ép WebSocket gây lỗi qua ngrok
                        accessTokenFactory: async () => {
                            try {
                                const token = await SecureStore.getItemAsync("userToken");
                                return token || "";
                            } catch {
                                return "";
                            }
                        },
                    })
                    .withAutomaticReconnect({
                        nextRetryDelayInMilliseconds: () => 3000,
                    })
                    .build();

                // Tăng keepalive/timeout để tránh bị server đóng do timeout ngắn
                // @ts-ignore: thuộc tính runtime
                connection.keepAliveIntervalInMilliseconds = 15000;
                // @ts-ignore: thuộc tính runtime
                connection.serverTimeoutInMilliseconds = 180000; // 3 phút

                connection.onclose((err) => {
                    if (err) {
                        console.error("❌ SignalR closed with error:", err);
                    } else {
                        console.log("ℹ️ SignalR closed cleanly");
                    }
                });

                connection.onreconnecting((err) => {
                    console.log("🔁 SignalR reconnecting...", err?.message);
                });
                connection.onreconnected(async () => {
                    try {
                        await connection.invoke("JoinGroup", groupState);
                        console.log("👥 Re-joined group after reconnect:", groupState);
                    } catch (e) {
                        console.warn("⚠️ Failed to re-join group:", e);
                    }
                });

                connection.on("payment", (data) => {
                    console.log("📩 Received from SignalR:", data);

                    if (data.statusCode === 200) {
                        console.log("Zô rồi");
                        //  Thanh toán thành công -> mở modal
                        setShowModal(true);
                        // Nếu muốn chuyển về trang chủ sau 5s:
                        setTimeout(() => {
                            navigation.navigate("MainTabs", { screen: "Trang Chủ" });
                        }, 5000);
                    } else {
                        console.warn("⚠️ Payment failed:", data);
                        Alert.alert("Thanh toán thất bại", "Vui lòng thử lại sau.");
                    }

                    // Dừng kết nối sau khi xử lý và điều hướng (đợi modal/navigate hoàn tất)
                    setTimeout(() => connection.stop(), 8000);
                });

                connection.start()
                    .then(async () => {
                        console.log("✅ SignalR connected");
                        await connection.invoke("JoinGroup", groupState);
                        console.log("👥 Joined group:", groupState);

                        // Sau khi join group, mở trang thanh toán
                        Linking.openURL(result.url);
                    })
                    .catch(err => {
                        console.warn("❌ SignalR connection error:", err);
                        Alert.alert("Lỗi", "Không thể kết nối đến máy chủ thanh toán.");
                    });
            } else {
                Alert.alert("Thành công", "Đã thanh toán bằng tiền mặt á");
                navigation.navigate("MainTabs", { screen: "Trang Chủ" });
            }
        } catch (error) {
            Alert.alert("Lỗi", "Không thể kết nối đến máy chủ.");
        }

    };

    if (loading) return <ActivityIndicator size="large" color="blue" style={{ marginTop: 100 }} />;
    if (!thanhToanData) return <Text style={styles.empty}>Không có dữ liệu thanh toán.</Text>;

    const { khachHang, data, tongTien } = thanhToanData;

    return (

        <View style={{ flex: 1 }}>

            <ScrollView style={styles.container}>
                {/* Thông tin khách hàng */}
                <Text style={styles.title}>Thông tin khách hàng</Text>
                <View style={styles.infoBox}>
                    <Text>👤 Họ tên: {khachHang.hoTen}</Text>
                    <Text>📧 Email: {khachHang.email}</Text>
                    <Text>📱 SĐT: {khachHang.soDienThoai}</Text>
                </View>

                {/* Nhập địa chỉ giao hàng */}
                <Text style={styles.title}>Địa chỉ giao hàng</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Nhập địa chỉ giao hàng..."
                    value={diaChiGiao}
                    onChangeText={setDiaChiGiao}
                />

                {/* Ghi chú */}
                <Text style={styles.title}>Ghi chú</Text>
                <TextInput
                    style={[styles.input, { height: 80 }]}
                    placeholder="Ghi chú (tùy chọn)..."
                    value={ghiChu}
                    onChangeText={setGhiChu}
                    multiline
                />

                {/* Phương thức thanh toán */}
                <Text style={styles.title}>Phương thức thanh toán</Text>
                <View style={styles.methodRow}>
                    <TouchableOpacity
                        style={[
                            styles.methodButton,
                            phuongThuc === 0 && styles.methodActive,
                        ]}
                        onPress={() => setPhuongThuc(0)}
                    >
                        <Text
                            style={
                                phuongThuc === 0
                                    ? styles.methodTextActive
                                    : styles.methodText
                            }
                        >
                            💵 Tiền mặt
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.methodButton,
                            phuongThuc === 1 && styles.methodActive,
                        ]}
                        onPress={() => setPhuongThuc(1)}
                    >
                        <Text
                            style={
                                phuongThuc === 1
                                    ? styles.methodTextActive
                                    : styles.methodText
                            }
                        >
                            💳 Chuyển khoản
                        </Text>
                    </TouchableOpacity>
                </View>


                <Text style={styles.title}>Sản phẩm thanh toán</Text>
                <FlatList
                    data={data}
                    keyExtractor={(item) => item.sanPhamId.toString()}
                    scrollEnabled={false} //  Quan trọng: tắt cuộn của FlatList
                    renderItem={({ item }) => (
                        <View style={styles.item}>
                            <Image
                                source={{ uri: item.anhDaiDien }}
                                style={styles.image}
                            />
                            <View style={{ flex: 1 }}>
                                <Text style={styles.productName}>
                                    {item.tenSanPham}
                                </Text>
                                <Text>Số lượng: {item.soLuong}</Text>
                                <Text>Giá: {item.gia.toLocaleString()} đ</Text>
                                <Text style={styles.price}>
                                    Thành tiền: {item.thanhTien.toLocaleString()} đ
                                </Text>
                            </View>
                        </View>
                    )}
                />

                {/* Tổng tiền + nút đặt hàng */}
                <Text style={styles.total}>
                    Tổng tiền: {tongTien.toLocaleString()} đ
                </Text>

                <TouchableOpacity style={styles.button} onPress={handleDatHang}>
                    <Text style={styles.buttonText}>Đặt hàng ngay</Text>
                </TouchableOpacity>


            </ScrollView>

            {showModal && (
                <View style={styles.modalOverlay}>
                    <View style={styles.modalBox}>
                        <Image
                            source={{ uri: "https://cdn-icons-png.flaticon.com/512/190/190411.png" }}
                            style={styles.modalIcon}
                        />
                        <Text style={styles.modalTitle}>🎉 Thanh toán thành công!</Text>
                        <Text style={styles.modalMessage}>
                            Cảm ơn bạn đã mua hàng tại cửa hàng của chúng tôi.
                        </Text>

                        <TouchableOpacity
                            style={styles.modalButton}
                            onPress={() => {
                                setShowModal(false);
                                navigation.navigate("MainTabs", { screen: "Trang Chủ" });
                            }}
                        >
                            <Text style={styles.modalButtonText}>Về Trang Chủ</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </View>
    );

}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16, backgroundColor: "#fff" },
    title: { fontWeight: "bold", fontSize: 18, marginVertical: 8 },
    infoBox: {
        backgroundColor: "#f2f2f2",
        borderRadius: 10,
        padding: 10,
        marginBottom: 10,
    },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        padding: 10,
        marginBottom: 10,
    },
    methodRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
    methodButton: {
        flex: 1,
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#ccc",
        alignItems: "center",
        marginHorizontal: 4,
    },
    methodActive: { backgroundColor: "#007AFF", borderColor: "#007AFF" },
    methodText: { color: "#333" },
    methodTextActive: { color: "#fff", fontWeight: "bold" },
    item: {
        flexDirection: "row",
        backgroundColor: "#f8f8f8",
        marginVertical: 6,
        padding: 10,
        borderRadius: 10,
    },
    image: { width: 70, height: 70, borderRadius: 8, marginRight: 10 },
    productName: { fontWeight: "bold", fontSize: 16 },
    price: { color: "green", fontWeight: "bold" },
    total: { fontSize: 18, fontWeight: "bold", textAlign: "right", marginTop: 10 },
    button: {
        backgroundColor: "#007AFF",
        padding: 14,
        borderRadius: 10,
        alignItems: "center",
        marginVertical: 20,
    },
    buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
    empty: { textAlign: "center", marginTop: 50, color: "gray" },
    modalOverlay: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center",
    },
    modalBox: {
        width: "80%",
        backgroundColor: "#fff",
        borderRadius: 20,
        padding: 20,
        alignItems: "center",
        elevation: 10,
    },
    modalIcon: {
        width: 80,
        height: 80,
        marginBottom: 10,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 10,
        color: "#28a745",
    },
    modalMessage: {
        fontSize: 16,
        textAlign: "center",
        marginBottom: 20,
    },
    modalButton: {
        backgroundColor: "#007AFF",
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 10,
    },
    modalButtonText: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 16,
    },

});
