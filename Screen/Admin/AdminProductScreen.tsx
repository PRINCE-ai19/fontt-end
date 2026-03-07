import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Modal,
    Alert,
    ActivityIndicator,
    Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { layTatCaSanPham, Product, xoaSanPham } from "../../Data/repositories/SanPham";
import { layTatCaDanhMuc, DanhMuc } from "../../Data/repositories/Category";

export default function AdminProductScreen() {
    const navigation = useNavigation<any>();
    const [loading, setLoading] = useState(true);
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<DanhMuc[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [formData, setFormData] = useState({
        tenSanPham: "",
        thuongHieu: "",
        gia: "",
        giaGiam: "",
        soLuongTon: "",
        moTa: "",
        danhMucId: "",
    });
    const [saving, setSaving] = useState(false);

    useFocusEffect(
        React.useCallback(() => {
            loadData();
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [])
    );

    const loadData = async () => {
        setLoading(true);
        try {
            const [productsRes, categoriesRes] = await Promise.all([
                layTatCaSanPham(),
                layTatCaDanhMuc(),
            ]);

            if (productsRes.success && productsRes.data) {
                setProducts(productsRes.data);
            }

            if (categoriesRes.success && categoriesRes.data) {
                setCategories(categoriesRes.data);
            }
        } catch (error) {
            console.error("Lỗi khi load dữ liệu:", error);
            Alert.alert("Lỗi", "Đã xảy ra lỗi khi tải dữ liệu");
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setEditingProduct(null);
        setFormData({
            tenSanPham: "",
            thuongHieu: "",
            gia: "",
            giaGiam: "",
            soLuongTon: "",
            moTa: "",
            danhMucId: "",
        });
        setModalVisible(true);
    };

    const handleEdit = (product: Product) => {
        setEditingProduct(product);
        setFormData({
            tenSanPham: product.tenSanPham || "",
            thuongHieu: product.thuongHieu || "",
            gia: product.gia?.toString() || "",
            giaGiam: product.giaGiam?.toString() || "",
            soLuongTon: product.soLuongTon?.toString() || "",
            moTa: product.moTa || "",
            danhMucId: "",
        });
        setModalVisible(true);
    };

    const handleDelete = (product: Product) => {
        Alert.alert(
            "Xác nhận",
            `Bạn có chắc chắn muốn xóa sản phẩm "${product.tenSanPham}"?`,
            [
                { text: "Hủy", style: "cancel" },
                {
                    text: "Xóa",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            const res = await xoaSanPham(product.id);
                            if (res.success) {
                                Alert.alert("Thành công", res.message || "Đã xóa sản phẩm");
                                loadData();
                            } else {
                                Alert.alert("Lỗi", res.message || "Không thể xóa sản phẩm");
                            }
                        } catch (error) {
                            console.error("Lỗi khi xóa:", error);
                            Alert.alert("Lỗi", "Đã xảy ra lỗi khi xóa");
                        }
                    },
                },
            ]
        );
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#007AFF" />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Quản lý sản phẩm</Text>
                <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
                    <Ionicons name="add" size={24} color="#007AFF" />
                </TouchableOpacity>
            </View>

            {/* List */}
            <ScrollView style={styles.scrollView}>
                {products.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="cube-outline" size={64} color="#ccc" />
                        <Text style={styles.emptyText}>Chưa có sản phẩm nào</Text>
                    </View>
                ) : (
                    products.map((product) => (
                        <View key={product.id} style={styles.productCard}>
                            {product.hinhAnhDaiDien && (
                                <Image
                                    source={{ uri: product.hinhAnhDaiDien }}
                                    style={styles.productImage}
                                />
                            )}
                            <View style={styles.productInfo}>
                                <Text style={styles.productName}>{product.tenSanPham}</Text>
                                <Text style={styles.productBrand}>{product.thuongHieu}</Text>
                                <Text style={styles.productPrice}>
                                    {product.gia?.toLocaleString("vi-VN")}đ
                                </Text>
                                <Text style={styles.productCategory}>{product.danhMuc}</Text>
                            </View>
                            <View style={styles.actionButtons}>
                                <TouchableOpacity
                                    style={styles.editButton}
                                    onPress={() => handleEdit(product)}
                                >
                                    <Ionicons name="pencil" size={20} color="#007AFF" />
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.deleteButton}
                                    onPress={() => handleDelete(product)}
                                >
                                    <Ionicons name="trash" size={20} color="#ff3b30" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>

            {/* Modal Form - Placeholder */}
            <Modal
                visible={modalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {editingProduct ? "Sửa sản phẩm" : "Thêm sản phẩm"}
                            </Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <Ionicons name="close" size={24} color="#333" />
                            </TouchableOpacity>
                        </View>
                        <View style={styles.modalBody}>
                            <Text style={styles.comingSoonText}>
                                Tính năng thêm/sửa sản phẩm đang được phát triển
                            </Text>
                            <Text style={styles.comingSoonSubText}>
                                Vui lòng sử dụng API hoặc web admin để quản lý sản phẩm
                            </Text>
                        </View>
                    </View>
                </View>
            </Modal>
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
        justifyContent: "space-between",
        backgroundColor: "#fff",
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#e0e0e0",
    },
    backButton: {
        padding: 5,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#333",
    },
    addButton: {
        padding: 5,
    },
    scrollView: {
        flex: 1,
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
        color: "#999",
        marginTop: 20,
    },
    productCard: {
        flexDirection: "row",
        backgroundColor: "#fff",
        margin: 10,
        padding: 15,
        borderRadius: 8,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    productImage: {
        width: 80,
        height: 80,
        borderRadius: 8,
        marginRight: 15,
    },
    productInfo: {
        flex: 1,
    },
    productName: {
        fontSize: 16,
        fontWeight: "600",
        color: "#333",
        marginBottom: 5,
    },
    productBrand: {
        fontSize: 14,
        color: "#666",
        marginBottom: 5,
    },
    productPrice: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#ff6600",
        marginBottom: 5,
    },
    productCategory: {
        fontSize: 12,
        color: "#999",
    },
    actionButtons: {
        flexDirection: "row",
        gap: 10,
        alignItems: "center",
    },
    editButton: {
        padding: 8,
    },
    deleteButton: {
        padding: 8,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "flex-end",
    },
    modalContent: {
        backgroundColor: "#fff",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        maxHeight: "80%",
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#333",
    },
    modalBody: {
        padding: 20,
        alignItems: "center",
    },
    comingSoonText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#333",
        textAlign: "center",
        marginBottom: 10,
    },
    comingSoonSubText: {
        fontSize: 14,
        color: "#666",
        textAlign: "center",
    },
});

