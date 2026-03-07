import React, { useState, useEffect, useCallback } from "react";
import { View, Text, TextInput, Image, TouchableOpacity, StyleSheet, Dimensions, ActivityIndicator, FlatList, Alert } from "react-native";
import Swiper from "react-native-swiper";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import CategoryScreen from "./CategoryHomeScreen";
import { layTatCaSanPham, Product } from "../../Data/repositories/SanPham";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { getUserId } from "../../Data/repositories/GioHang";
import AddToCartModal from "../Cart/AddToCartModal";
import { toggleYeuThich, kiemTraYeuThich, laySanPhamYeuThich, SanPhamYeuThich } from "../../Data/repositories/SanPhamYeuThich";

const { width, height } = Dimensions.get("window");

export default function HomeScreen() {
   const [searchText, setSearchText] = useState("");
   const [loading, setLoading] = useState(true);
   const [products, setProducts] = useState<Product[]>([]);
   const [taiKhoanId, setTaiKhoanId] = useState<number | null>(null);
   const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
   const [modalVisible, setModalVisible] = useState(false);
   const [favoriteMap, setFavoriteMap] = useState<{ [key: number]: boolean }>({});
   const [favoriteProducts, setFavoriteProducts] = useState<SanPhamYeuThich[]>([]);
   const [loadingFavorites, setLoadingFavorites] = useState(false);

   const navigation = useNavigation<any>();

   //  Tách hàm load sản phẩm để tái sử dụng
   const fetchProducts = useCallback(async () => {
      setLoading(true);
      const res = await layTatCaSanPham();
      if (res.success && res.data) {
         setProducts(res.data);
         // Load trạng thái yêu thích sau khi có sản phẩm
         if (taiKhoanId) {
            loadFavoriteStatuses(taiKhoanId, res.data);
         }
      } else {
         Alert.alert("Lỗi", res.message || "Không thể tải sản phẩm");
      }
      setLoading(false);
   }, [taiKhoanId]);

   const loadFavoriteStatuses = async (userId: number, productList: Product[]) => {
      if (productList.length === 0) return;
      const statusMap: { [key: number]: boolean } = {};
      for (const product of productList) {
         const res = await kiemTraYeuThich(userId, product.id);
         if (res.success && res.data) {
            statusMap[product.id] = res.data.isFavorite;
         }
      }
      setFavoriteMap(statusMap);
   };

   useEffect(() => {
      const loadUserId = async () => {
         const id = await getUserId();
         if (id) {
            const userId = Number(id);
            setTaiKhoanId(userId);
            // Load danh sách sản phẩm yêu thích
            loadFavoriteProducts(userId);
         }
      };
      loadUserId();
   }, [loadFavoriteProducts]);

   useEffect(() => {
      fetchProducts(); // Load sản phẩm khi có taiKhoanId
   }, [fetchProducts]);

   // Reload danh sách yêu thích khi màn hình được focus
   useFocusEffect(
      React.useCallback(() => {
         if (taiKhoanId) {
            loadFavoriteProducts(taiKhoanId);
         }
      }, [taiKhoanId, loadFavoriteProducts])
   );

   const loadFavoriteProducts = useCallback(async (userId: number) => {
      setLoadingFavorites(true);
      try {
         const res = await laySanPhamYeuThich(userId);
         if (res.success && res.data) {
            setFavoriteProducts(res.data);
         }
      } catch (error) {
         console.error("Lỗi khi load sản phẩm yêu thích:", error);
      } finally {
         setLoadingFavorites(false);
      }
   }, []);

   const handleToggleFavorite = async (productId: number) => {
      if (!taiKhoanId) {
         Alert.alert("Thông báo", "Vui lòng đăng nhập để sử dụng tính năng yêu thích");
         return;
      }

      try {
         const res = await toggleYeuThich(taiKhoanId, productId);
         if (res.success && res.data) {
            setFavoriteMap((prev) => ({
               ...prev,
               [productId]: res.data!.isFavorite,
            }));
            // Reload danh sách yêu thích
            if (res.data.isFavorite) {
               // Nếu thêm vào yêu thích, reload danh sách
               loadFavoriteProducts(taiKhoanId);
            } else {
               // Nếu xóa khỏi yêu thích, xóa khỏi danh sách
               setFavoriteProducts((prev) => prev.filter(f => f.sanPhamId !== productId));
            }
         } else {
            Alert.alert("Lỗi", res.message || "Không thể thay đổi trạng thái yêu thích");
         }
      } catch (error) {
         Alert.alert("Lỗi", "Đã xảy ra lỗi khi thay đổi trạng thái yêu thích");
      }
   };



   const handleNavigate = (item: Product) => {
      navigation.navigate("ProductDetail", { id: item.id });
   };

   const renderProduct = ({ item }: { item: Product }) => {
      const isFavorite = favoriteMap[item.id] || false;
      const hasDiscount = (item.phanTramGiam && item.phanTramGiam > 0) || (item.giaGiam && item.giaGiam < item.gia);
      const discountPercent = item.phanTramGiam || (item.giaGiam ? Math.round(((item.gia - item.giaGiam) / item.gia) * 100) : 0);
      const finalPrice = item.giaSauGiam || item.giaGiam || item.gia;
      const originalPrice = item.gia;
      
      return (
         <View style={styles.productCard}>
            <TouchableOpacity activeOpacity={0.8} onPress={() => handleNavigate(item)}>
               <View style={styles.productImageContainer}>
                  <Image source={{ uri: item.hinhAnhDaiDien }} style={styles.productImage} />
                  {/* Tag giảm giá */}
                  {hasDiscount && discountPercent > 0 && (
                     <View style={styles.discountTag}>
                        <Text style={styles.discountText}>-{discountPercent}%</Text>
                     </View>
                  )}
                  {/* ❤️ Nút yêu thích */}
                  <TouchableOpacity
                     style={styles.favoriteButtonOverlay}
                     onPress={(e) => {
                        e.stopPropagation();
                        handleToggleFavorite(item.id);
                     }}
                  >
                     <Ionicons 
                        name={isFavorite ? "heart" : "heart-outline"} 
                        size={20} 
                        color={isFavorite ? "#ff3040" : "#666"} 
                     />
                  </TouchableOpacity>
               </View>
               <View style={{ paddingHorizontal: 6, paddingVertical: 4 }}>
                  <Text style={styles.productName} numberOfLines={1}>
                     {item.tenSanPham}
                  </Text>
                  <View style={styles.priceContainer}>
                     {hasDiscount && originalPrice > finalPrice ? (
                        <>
                           <Text style={styles.productPriceDiscount}>
                              {finalPrice.toLocaleString("vi-VN")} ₫
                           </Text>
                           <Text style={styles.productPriceOriginal}>
                              {originalPrice.toLocaleString("vi-VN")} ₫
                           </Text>
                        </>
                     ) : (
                        <Text style={styles.productPrice}>
                           {originalPrice.toLocaleString("vi-VN")} ₫
                        </Text>
                     )}
                  </View>
               </View>
            </TouchableOpacity>

            {/* 🛒 Nút giỏ hàng */}
            <TouchableOpacity
               style={styles.cartButton}
               onPress={() => {
                  setSelectedProduct({
                     id: item.id,
                     tenSanPham: item.tenSanPham,
                     gia: finalPrice,
                     soLuongTon: item.soLuongTon,
                     anhDaiDien: item.hinhAnhDaiDien,
                  });
                  setModalVisible(true);
               }}
            >
               <Ionicons name="cart-outline" size={20} color="#007AFF" />
            </TouchableOpacity>
         </View>
      );
   };

   const renderFavoriteProduct = ({ item }: { item: SanPhamYeuThich }) => {
      if (!item.sanPham) return null;
      
      const product = item.sanPham;
      
      return (
         <View style={styles.favoriteProductCard}>
            <TouchableOpacity 
               activeOpacity={0.8} 
               onPress={() => navigation.navigate("ProductDetail", { id: product.id })}
            >
               <Image 
                  source={{ uri: product.hinhAnhDaiDien || "" }} 
                  style={styles.favoriteProductImage} 
               />
               <View style={{ paddingHorizontal: 6, paddingVertical: 4 }}>
                  <Text style={styles.favoriteProductName} numberOfLines={1}>
                     {product.tenSanPham}
                  </Text>
                  <Text style={styles.favoriteProductPrice}>
                     {product.gia.toLocaleString("vi-VN")} ₫
                  </Text>
               </View>
            </TouchableOpacity>

            {/* ❤️ Nút yêu thích - luôn đỏ vì đã trong danh sách yêu thích */}
            <TouchableOpacity
               style={styles.favoriteButton}
               onPress={() => handleToggleFavorite(product.id)}
            >
               <Ionicons name="heart" size={20} color="#ff3040" />
            </TouchableOpacity>

            {/* 🛒 Nút giỏ hàng */}
            <TouchableOpacity
               style={styles.cartButton}
               onPress={() => {
                  setSelectedProduct({
                     id: product.id,
                     tenSanPham: product.tenSanPham,
                     gia: product.gia,
                     soLuongTon: product.soLuongTon,
                     anhDaiDien: product.hinhAnhDaiDien,
                  });
                  setModalVisible(true);
               }}
            >
               <Ionicons name="cart-outline" size={20} color="#007AFF" />
            </TouchableOpacity>
         </View>
      );
   };

   const renderHeader = () => (
      <>
         {/* Thanh tìm kiếm */}
         <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => navigation.navigate("SearchScreen")}
            style={styles.searchContainer}
         >
            <Ionicons name="search" size={22} color="#888" />
            <Text style={{ color: "#888", fontSize: 16, marginLeft: 8 }}>
               Tìm kiếm sản phẩm...
            </Text>
         </TouchableOpacity>

         {/* Banner */}
         <View style={styles.swiperContainer}>
            <Swiper autoplay autoplayTimeout={3} showsPagination dotColor="#ccc" activeDotColor="#ff6600" loop>
               <View style={styles.slide}>
                  <Image source={require("../../assets/images/Backgourd.png")} style={styles.image} resizeMode="cover" />
               </View>
               <View style={styles.slide}>
                  <Image source={require("../../assets/images/Backgroud2.jpg")} style={styles.image} resizeMode="cover" />
               </View>
               <View style={styles.slide}>
                  <Image source={require("../../assets/images/Backgourd3.png")} style={styles.image} resizeMode="cover" />
               </View>
            </Swiper>
         </View>

         {/* Danh mục */}
         <View style={styles.categorySection}>
            <CategoryScreen />
         </View>

         {/* Sản phẩm yêu thích */}
         {taiKhoanId && (
            <View style={styles.favoriteSection}>
               <View style={styles.sectionHeader}>
                  <Ionicons name="heart" size={24} color="#ff3040" />
                  <Text style={styles.sectionTitle}>Sản phẩm yêu thích</Text>
               </View>
               {loadingFavorites ? (
                  <View style={styles.favoriteLoadingContainer}>
                     <ActivityIndicator size="small" color="#ff3040" />
                  </View>
               ) : favoriteProducts.length > 0 ? (
                  <FlatList
                     data={favoriteProducts}
                     keyExtractor={(item) => item.id.toString()}
                     renderItem={renderFavoriteProduct}
                     horizontal
                     showsHorizontalScrollIndicator={false}
                     contentContainerStyle={styles.favoriteListContainer}
                  />
               ) : (
                  <View style={styles.emptyFavoriteContainer}>
                     <Ionicons name="heart-outline" size={40} color="#ccc" />
                     <Text style={styles.emptyFavoriteText}>Chưa có sản phẩm yêu thích</Text>
                  </View>
               )}
            </View>
         )}

         <Text style={styles.sectionTitle}>Tất cả sản phẩm</Text>
      </>
   );

   if (loading) {
      return (
         <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={{ marginTop: 10 }}>Đang tải sản phẩm...</Text>
         </View>
      );
   }

   return (
      <SafeAreaView style={styles.safeArea}>
         <FlatList
            data={products}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            columnWrapperStyle={{ justifyContent: "space-between", paddingHorizontal: 15 }}
            ListHeaderComponent={renderHeader}
            renderItem={renderProduct}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 80 }}
         />

         {/*  Modal thêm vào giỏ hàng */}
         {selectedProduct && (
            <AddToCartModal
               visible={modalVisible}
               setModalVisible={setModalVisible}
               sanPham={selectedProduct}
               taiKhoanId={taiKhoanId ?? 0}
               onAdded={fetchProducts} //  reload tồn kho khi thêm giỏ hàng
            />
         )}
      </SafeAreaView>
   );
}

const styles = StyleSheet.create({
   safeArea: { flex: 1, backgroundColor: "#fff" },
   loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
   searchContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 10,
      marginHorizontal: 15,
      backgroundColor: "#f2f2f2",
      borderRadius: 25,
      paddingHorizontal: 10,
      elevation: 3,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 2,
   },
   searchInput: { flex: 1, paddingVertical: 8, paddingHorizontal: 10, fontSize: 16 },
   searchButton: { backgroundColor: "#ff6600", padding: 8, borderRadius: 50 },
   swiperContainer: { height: height * 0.25, width: "100%", marginTop: 10 },
   slide: { flex: 1, justifyContent: "center", alignItems: "center" },
   image: { width: "100%", height: "100%" },
   categorySection: { marginTop: 10 },
   sectionTitle: { fontSize: 18, fontWeight: "bold", color: "#333", marginTop: 20, marginLeft: 15 },
   favoriteSection: {
      marginTop: 20,
      marginBottom: 10,
   },
   sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginLeft: 15,
      marginBottom: 10,
   },
   favoriteListContainer: {
      paddingHorizontal: 15,
      paddingVertical: 5,
   },
   favoriteProductCard: {
      backgroundColor: "#fff",
      width: width * 0.45,
      borderRadius: 10,
      marginRight: 10,
      padding: 10,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 3,
      position: "relative",
   },
   favoriteProductImage: { width: "100%", height: 130, borderRadius: 8 },
   favoriteProductName: { fontSize: 14, fontWeight: "600", color: "#333", marginTop: 6 },
   favoriteProductPrice: { fontSize: 14, fontWeight: "bold", color: "#ff6600", marginTop: 4 },
   favoriteLoadingContainer: {
      height: 180,
      justifyContent: "center",
      alignItems: "center",
   },
   emptyFavoriteContainer: {
      height: 180,
      justifyContent: "center",
      alignItems: "center",
      marginHorizontal: 15,
   },
   emptyFavoriteText: {
      marginTop: 10,
      color: "#999",
      fontSize: 14,
   },
   productCard: {
      backgroundColor: "#fff",
      width: width * 0.45,
      borderRadius: 10,
      marginTop: 15,
      padding: 10,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 3,
      position: "relative",
   },
   productImageContainer: {
      position: "relative",
      width: "100%",
   },
   productImage: { width: "100%", height: 130, borderRadius: 8 },
   discountTag: {
      position: "absolute",
      top: 8,
      right: 8,
      backgroundColor: "#ff3040",
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 4,
      zIndex: 2,
   },
   discountText: {
      color: "#fff",
      fontSize: 12,
      fontWeight: "bold",
   },
   favoriteButtonOverlay: {
      position: "absolute",
      top: 8,
      left: 8,
      backgroundColor: "rgba(255, 255, 255, 0.9)",
      borderRadius: 20,
      padding: 6,
      zIndex: 2,
   },
   productName: { fontSize: 14, fontWeight: "600", color: "#333", marginTop: 6 },
   priceContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 4,
      flexWrap: "wrap",
   },
   productPrice: { fontSize: 14, fontWeight: "bold", color: "#ff6600" },
   productPriceDiscount: {
      fontSize: 14,
      fontWeight: "bold",
      color: "#ff3040",
      marginRight: 6,
   },
   productPriceOriginal: {
      fontSize: 12,
      color: "#999",
      textDecorationLine: "line-through",
   },
   favoriteButton: {
      position: "absolute",
      top: 8,
      right: 8,
      backgroundColor: "#fff",
      borderRadius: 20,
      padding: 6,
      elevation: 4,
      shadowColor: "#000",
      shadowOpacity: 0.15,
      shadowRadius: 3,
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
