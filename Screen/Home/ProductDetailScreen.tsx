import { useEffect, useState } from "react";
import { ScrollView, View, StyleSheet, Dimensions, Image, Text, ActivityIndicator, TouchableOpacity } from "react-native";
import Swiper from "react-native-swiper";
import { layChiTietSanPham, ProductDetail } from "../../Data/repositories/SanPham";
import AddToCartModal from "../Cart/AddToCartModal";
import { getUserId } from "../../Data/repositories/GioHang";
import { useNavigation } from "@react-navigation/native";
import { toggleYeuThich, kiemTraYeuThich } from "../../Data/repositories/SanPhamYeuThich";
import { Ionicons } from "@expo/vector-icons";
import { Alert } from "react-native";

const { width } = Dimensions.get("window");
export default function ProductDetailScreen({ route }: any) {
    const { id } = route.params;
    const [loading, setLoading] = useState(true);
    const [product, setProduct] = useState<ProductDetail | null>(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [taiKhoanId, setTaiKhoanId] = useState<number | null>(null);
    const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
    const [isFavorite, setIsFavorite] = useState(false);
    const navigation = useNavigation<any>();

    useEffect(() => {
        const fetchData = async () => {
            const res = await layChiTietSanPham(id);
            if (res.success && res.data) {
                setProduct(res.data);
            }
            setLoading(false);
        };

        const loadUserId = async () => {
            const userId = await getUserId();
            if (userId) {
                const userIdNum = Number(userId);
                setTaiKhoanId(userIdNum);
                // Kiểm tra trạng thái yêu thích
                const favoriteRes = await kiemTraYeuThich(userIdNum, id);
                if (favoriteRes.success && favoriteRes.data) {
                    setIsFavorite(favoriteRes.data.isFavorite);
                }
            }
        };

        fetchData();
        loadUserId();
    }, [id]);

    const handleToggleFavorite = async () => {
        if (!taiKhoanId) {
            Alert.alert("Thông báo", "Vui lòng đăng nhập để sử dụng tính năng yêu thích");
            return;
        }

        try {
            const res = await toggleYeuThich(taiKhoanId, id);
            if (res.success && res.data) {
                setIsFavorite(res.data.isFavorite);
            } else {
                Alert.alert("Lỗi", res.message || "Không thể thay đổi trạng thái yêu thích");
            }
        } catch (error) {
            Alert.alert("Lỗi", "Đã xảy ra lỗi khi thay đổi trạng thái yêu thích");
        }
    };

    if (loading) {
        return <ActivityIndicator size="large" color="#ff6600" style={{ flex: 1, justifyContent: "center" }} />;
    }

    if (!product) {
        return (
            <View style={styles.center}>
                <Text>Không tìm thấy sản phẩm</Text>
            </View>
        );
    }

    return (
        <View style={{ flex: 1 }}>
            <ScrollView style={styles.container}>
                <View style={styles.swiperContainer}>
                    <Swiper style={styles.swiper} showsPagination={true} activeDotColor="#ff6600">
                        {product.hinhAnhList.map((img, index) => (
                            <Image key={index} source={{ uri: img }} style={styles.image} resizeMode="contain" />
                        ))}
                    </Swiper>
                    {/* ❤️ Nút yêu thích */}
                    <TouchableOpacity
                        style={styles.favoriteButton}
                        onPress={handleToggleFavorite}
                    >
                        <Ionicons 
                            name={isFavorite ? "heart" : "heart-outline"} 
                            size={28} 
                            color={isFavorite ? "#ff3040" : "#fff"} 
                        />
                    </TouchableOpacity>
                </View>
                <View style={styles.info}>
                    <Text style={styles.name}>{product.tenSanPham}</Text>
                    <Text style={styles.price}>{product.gia.toLocaleString()} đ</Text>
                    <Text style={styles.brand}>Thương hiệu: {product.thuongHieu}</Text>
                    <Text style={styles.category}>Danh mục: {product.danhMuc}</Text>
                    <Text style={styles.desc}>{product.moTa}</Text>
                </View>

            </ScrollView >

            <View style={styles.buttonContainer}>
                <TouchableOpacity style={[styles.button, styles.cartButton]}
                    onPress={() => {
                        setSelectedProduct({
                            id: product.id,
                            tenSanPham: product.tenSanPham,
                            gia: product.gia,
                            soLuongTon: product.soLuongTon,
                            anhDaiDien: product.hinhAnhList[0],
                        })
                        setModalVisible(true);
                    }}>
                    <Text style={styles.buttonText}>Thêm giỏ hàng</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.button, styles.buyButton]}
                >
                    <Text style={styles.buttonText}>Thanh toán</Text>
                </TouchableOpacity>
            </View>


            <AddToCartModal
                visible={modalVisible}
                setModalVisible={setModalVisible}
                sanPham={selectedProduct}
                taiKhoanId={taiKhoanId ?? 0}

            />
        </View>

    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
    },
    swiperContainer: {
        position: "relative",
    },
    swiper: {
        height: width,
    },
    image: {
        width: width,
        height: width,
    },
    favoriteButton: {
        position: "absolute",
        top: 15,
        right: 15,
        backgroundColor: "rgba(0, 0, 0, 0.3)",
        borderRadius: 25,
        padding: 10,
        zIndex: 10,
    },
    info: {
        padding: 15,
    },
    name: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#333",
    },
    price: {
        fontSize: 20,
        color: "#ff6600",
        marginVertical: 8,
    },
    brand: {
        fontSize: 15,
        color: "#666",
    },
    category: {
        fontSize: 15,
        color: "#666",
    },
    desc: {
        marginTop: 10,
        fontSize: 16,
        lineHeight: 22,
        color: "#444",
    },
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    buttonContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        padding: 10,
        borderTopWidth: 1,
        borderTopColor: "#ddd",
        backgroundColor: "#fff",
    },
    cartButton: {
        backgroundColor: "#ffcc00",
    },
    buyButton: {
        backgroundColor: "#ff6600",
    },
    buttonText: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 16,
    }, button: {
        flex: 1,
        paddingVertical: 15,
        marginHorizontal: 5,
        borderRadius: 8,
        alignItems: "center",
    },
});