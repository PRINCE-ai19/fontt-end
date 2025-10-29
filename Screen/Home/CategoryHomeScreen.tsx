import { useEffect, useState } from "react";
import {
    Text,
    View,
    StyleSheet,
    ActivityIndicator,
    TouchableOpacity,
    Alert,
    Image,
    FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { DanhMuc, LayTatCaDanhMuc } from "../../Data/repositories/DanhMuc";
import { laySanPhamTheoDanhMuc, ProductCategory } from "../../Data/repositories/SanPham";
import { getUserId } from "../../Data/repositories/GioHang";
import AddToCartModal from "../Cart/AddToCartModal";

export default function CategoryScreen() {
    const [danhMucs, setDanhMucs] = useState<DanhMuc[]>([]);
    const [sanPhams, setSanPhams] = useState<ProductCategory[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingProduct, setLoadingProduct] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
    const [taiKhoanId, setTaiKhoanId] = useState<number | null>(null);
    const [selectedProduct, setSelectedProduct] = useState<ProductCategory | null>(null);
    const [modalVisible, setModalVisible] = useState(false);

    const navigation = useNavigation<any>();

    // 🔹 Lấy danh mục & userId khi mở trang
    useEffect(() => {
        const fetchData = async () => {
            try {
                const result = await LayTatCaDanhMuc();
                if (result.success && result.data) {
                    setDanhMucs(result.data);
                    const firstCategoryId = result.data[0]?.id;
                    if (firstCategoryId) {
                        setSelectedCategory(firstCategoryId);
                        await handleSelectCategory(firstCategoryId);
                    }
                } else {
                    Alert.alert("Lỗi", result.message || "Không thể tải danh mục");
                }
            } catch (error) {
                console.log("Lỗi tải danh mục:", error);
                Alert.alert("Lỗi", "Không thể tải danh mục sản phẩm.");
            } finally {
                setLoading(false);
            }
        };

        const loadUserId = async () => {
            const id = await getUserId();
            if (id) setTaiKhoanId(Number(id));
        };

        fetchData();
        loadUserId();
    }, []);

    // 🔹 Hàm chọn danh mục
    const handleSelectCategory = async (categoryId: number) => {
        setSelectedCategory(categoryId);
        setLoadingProduct(true);
        try {
            const result = await laySanPhamTheoDanhMuc(categoryId);
            if (result.success && result.data) {
                setSanPhams(result.data);
            } else {
                Alert.alert("Lỗi", result?.message || "Không thể tải sản phẩm");
            }
        } catch (error) {
            console.log("Lỗi tải sản phẩm:", error);
            Alert.alert("Lỗi", "Không thể tải sản phẩm.");
        } finally {
            setLoadingProduct(false);
        }
    };

    // 🔹 Nếu đang tải danh mục
    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#00bcd4" />
                <Text style={{ marginTop: 10 }}>Đang tải danh mục...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>DANH MỤC SẢN PHẨM</Text>

            {/* --- DANH MỤC --- */}
            <FlatList
                data={danhMucs}
                keyExtractor={(item) => item.id.toString()}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContainer}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        activeOpacity={0.8}
                        style={[
                            styles.categoryCard,
                            item.id === selectedCategory && styles.categoryCardActive,
                        ]}
                        onPress={() => handleSelectCategory(item.id)}
                    >
                        <Text
                            style={[
                                styles.categoryText,
                                item.id === selectedCategory && styles.categoryTextActive,
                            ]}
                        >
                            {item.tenDanhMuc}
                        </Text>
                    </TouchableOpacity>
                )}
            />

            {/* --- SẢN PHẨM --- */}
            {loadingProduct ? (
                <View style={styles.loadingProduct}>
                    <ActivityIndicator size="large" color="#007AFF" />
                    <Text style={{ marginTop: 8 }}>Đang tải sản phẩm...</Text>
                </View>
            ) : (
                <FlatList
                    data={sanPhams}
                    keyExtractor={(item) => item.id.toString()}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    renderItem={({ item: sp }) => (
                        <View style={styles.productCard}>
                            <TouchableOpacity
                                onPress={() =>
                                    navigation.navigate("ProductDetail", { id: sp.id })
                                }
                            >
                                <Image
                                    source={{ uri: sp.anhDaiDien }}
                                    style={styles.productImage}
                                />
                                <View style={styles.productInfo}>
                                    <Text style={styles.productName} numberOfLines={2}>
                                        {sp.tenSanPham}
                                    </Text>
                                    <Text style={styles.productBrand}>{sp.thuongHieu}</Text>
                                    <Text style={styles.productPrice}>
                                        {sp.gia.toLocaleString("vi-VN")}₫
                                    </Text>
                                </View>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.cartButton}
                                onPress={() => {
                                    setSelectedProduct(sp);
                                    setModalVisible(true);
                                }}
                            >
                                <Ionicons name="cart-outline" size={20} color="#007AFF" />
                            </TouchableOpacity>
                        </View>
                    )}
                />
            )}

            {/* --- MODAL THÊM GIỎ HÀNG --- */}
            {selectedProduct && (
                <AddToCartModal
                    visible={modalVisible}
                    setModalVisible={setModalVisible}
                    sanPham={selectedProduct}
                    taiKhoanId={taiKhoanId ?? 0}
                    onAdded={() => {
                        console.log("Đã thêm sản phẩm vào giỏ hàng");
                    }}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: 15,
        paddingHorizontal: 15,
    },
    title: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#000",
        marginBottom: 12,
    },
    scrollContainer: {
        paddingBottom: 5,
    },
    categoryCard: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        backgroundColor: "#fff",
        borderRadius: 20,
        marginRight: 10,
        borderWidth: 1,
        borderColor: "#ccc",
    },
    categoryCardActive: {
        borderColor: "#007AFF",
        backgroundColor: "#E8F0FE",
    },
    categoryText: {
        color: "#333",
        fontSize: 14,
        fontWeight: "500",
    },
    categoryTextActive: {
        color: "#007AFF",
        fontWeight: "bold",
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    loadingProduct: {
        marginTop: 30,
        alignItems: "center",
    },
    productCard: {
        backgroundColor: "#fff",
        borderRadius: 12,
        marginRight: 12,
        width: 160,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    productImage: {
        width: "100%",
        height: 130,
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
    },
    productInfo: {
        paddingHorizontal: 6,
        paddingVertical: 4,
    },
    productName: {
        fontSize: 14,
        fontWeight: "600",
        color: "#333",
        marginTop: 4,
    },
    productBrand: {
        fontSize: 12,
        color: "#777",
    },
    productPrice: {
        fontSize: 14,
        fontWeight: "700",
        color: "#FF3B30",
        marginTop: 4,
    },
    cartButton: {
        position: "absolute",
        bottom: 8,
        right: 8,
        backgroundColor: "#fff",
        borderRadius: 20,
        padding: 6,
        elevation: 4,
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 3,
    },
});
