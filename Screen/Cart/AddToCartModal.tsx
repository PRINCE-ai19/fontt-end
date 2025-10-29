import { useState } from "react";
import { Modal, StyleSheet, View, Text, TouchableOpacity, Alert, ActivityIndicator, Image, TextInput } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AntDesign } from "@expo/vector-icons";
import { themVaoGio } from "../../Data/repositories/GioHang";

interface AddToCartModalProps {
    visible: boolean;
    setModalVisible: (v: boolean) => void;
    sanPham?: { id: number; tenSanPham: string; gia: number; soLuongTon: number; anhDaiDien: string; } | null;
    taiKhoanId: number;
    onAdded?: () => void; // callback reload giỏ hàng
}

export default function AddToCartModal({ visible, setModalVisible, sanPham, taiKhoanId, onAdded, }: AddToCartModalProps) {
    const [soLuong, setSoLuong] = useState(1);
    const [loading, setLoading] = useState(false);

    const handleAddToCart = async () => {
        if (!sanPham) return;
        if (soLuong <= 0) {
            Alert.alert("Lỗi", "Số lượng không hợp lệ!");
            return;
        }

        if (soLuong > sanPham.soLuongTon) {
            Alert.alert("Lỗi", "Số lượng vượt quá tồn kho!");
            return;
        }

        setLoading(true);
        const result = await themVaoGio({
            taiKhoanId,
            sanPhamId: sanPham.id,
            soLuong,
        });
        setLoading(false);

        if (result.success) {
            Alert.alert("Thành công", "Đã thêm sản phẩm vào giỏ hàng!");
            setModalVisible(false);
            setSoLuong(1);
            onAdded && onAdded(); //  callback reload giỏ hàng
        } else {
            Alert.alert("Lỗi", result.message);
        }
    };

    return (
        <Modal visible={visible} transparent animationType="slide">
            <View style={styles.overlay}>
                <View style={styles.modalContainer}>
                    <AntDesign
                        style={{ alignSelf: "flex-end", padding: 4 }}
                        onPress={() => setModalVisible(false)}
                        name="close"
                        size={24}
                        color="black"
                    />

                    {/* --- Thông tin sản phẩm --- */}
                    {sanPham && (
                        <View style={styles.productInfo}>
                            <Image
                                source={{ uri: sanPham.anhDaiDien }}
                                style={styles.productImage}
                            />
                            <View style={styles.productDetails}>
                                <Text style={styles.productName} numberOfLines={2}>
                                    {sanPham.tenSanPham}
                                </Text>
                                <Text style={styles.stockText}>
                                    Số lượng tồn: {sanPham.soLuongTon}
                                </Text>
                                <Text style={styles.productPrice}>
                                    {sanPham.gia.toLocaleString("vi-VN")}₫
                                </Text>
                            </View>
                        </View>
                    )}

                    {/* --- Số lượng --- */}
                    <Text style={styles.sectionTitle}>Số lượng</Text>
                    <View style={styles.quantityContainer}>
                        <TouchableOpacity
                            style={[styles.quantityButton, soLuong <= 1 && { opacity: 0.5 }]}
                            onPress={() => setSoLuong((prev) => Math.max(1, prev - 1))}
                            disabled={soLuong <= 1}
                        >
                            <Ionicons name="remove" size={20} color="#000" />
                        </TouchableOpacity>

                        <TextInput
                            style={styles.quantityInput}
                            value={soLuong.toString()}
                            keyboardType="numeric"
                            onChangeText={(text) => {
                                const num = parseInt(text, 10);
                                if (!isNaN(num)) {
                                    if (num > sanPham!.soLuongTon) {
                                        Alert.alert("Lỗi", "Số lượng vượt quá tồn kho!");
                                        setSoLuong(sanPham!.soLuongTon);
                                    } else if (num <= 0) {
                                        setSoLuong(1);
                                    } else {
                                        setSoLuong(num);
                                    }
                                } else {
                                    setSoLuong(0);
                                }
                            }}
                        />

                        <TouchableOpacity
                            style={[
                                styles.quantityButton,
                                soLuong >= (sanPham?.soLuongTon || 1) && { opacity: 0.5 },
                            ]}
                            onPress={() =>
                                setSoLuong((prev) =>
                                    Math.min(sanPham?.soLuongTon || 1, prev + 1)
                                )
                            }
                            disabled={soLuong >= (sanPham?.soLuongTon || 1)}
                        >
                            <Ionicons name="add" size={20} color="#000" />
                        </TouchableOpacity>
                    </View>

                    {/* --- Nút Thêm vào giỏ hàng --- */}
                    <TouchableOpacity
                        style={styles.addButton}
                        onPress={handleAddToCart}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.addButtonText}>Thêm vào giỏ hàng</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "flex-end",
        alignItems: "center",
    },
    modalContainer: {
        backgroundColor: "#fff",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        width: "100%",
    },
    productInfo: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 15,
    },
    productImage: {
        width: 80,
        height: 80,
        borderRadius: 10,
        marginRight: 15,
    },
    productDetails: {
        flex: 1,
    },
    productName: {
        fontSize: 16,
        fontWeight: "600",
        color: "#000",
    },
    stockText: {
        color: "#555",
        fontSize: 13,
        marginTop: 4,
    },
    productPrice: {
        color: "#FF3B30",
        fontWeight: "700",
        fontSize: 16,
        marginTop: 4,
    },
    sectionTitle: {
        fontWeight: "600",
        fontSize: 15,
        marginBottom: 8,
        marginTop: 5,
    },
    quantityContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 25,
    },
    quantityButton: {
        width: 40,
        height: 40,
        borderRadius: 10,
        backgroundColor: "#f2f2f2",
        justifyContent: "center",
        alignItems: "center",
        marginHorizontal: 10,
    },
    quantityText: {
        fontSize: 18,
        fontWeight: "600",
        color: "#000",
        minWidth: 30,
        textAlign: "center",
    },
    addButton: {
        backgroundColor: "#007AFF",
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: "center",
    },
    addButtonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold",
    },
    quantityInput: {
        fontSize: 18,
        fontWeight: "600",
        color: "#000",
        minWidth: 50,
        textAlign: "center",
        borderBottomWidth: 1,
        borderColor: "#ccc",
        paddingVertical: 4,
    },

});
