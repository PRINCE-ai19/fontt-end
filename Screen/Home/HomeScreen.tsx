import React, { useState, useEffect, useCallback } from "react";
import { View, Text, TextInput, Image, TouchableOpacity, StyleSheet, Dimensions, ActivityIndicator, FlatList, Alert } from "react-native";
import Swiper from "react-native-swiper";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import CategoryScreen from "./CategoryHomeScreen";
import { layTatCaSanPham, Product } from "../../Data/repositories/SanPham";
import { useNavigation } from "@react-navigation/native";
import { getUserId } from "../../Data/repositories/GioHang";
import AddToCartModal from "../Cart/AddToCartModal";

const { width, height } = Dimensions.get("window");

export default function HomeScreen() {
   const [searchText, setSearchText] = useState("");
   const [loading, setLoading] = useState(true);
   const [products, setProducts] = useState<Product[]>([]);
   const [taiKhoanId, setTaiKhoanId] = useState<number | null>(null);
   const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
   const [modalVisible, setModalVisible] = useState(false);

   const navigation = useNavigation<any>();

   //  Tách hàm load sản phẩm để tái sử dụng
   const fetchProducts = useCallback(async () => {
      setLoading(true);
      const res = await layTatCaSanPham();
      if (res.success && res.data) {
         setProducts(res.data);
      } else {
         Alert.alert("Lỗi", res.message || "Không thể tải sản phẩm");
      }
      setLoading(false);
   }, []);

   useEffect(() => {
      fetchProducts(); // lần đầu tải
      const loadUserId = async () => {
         const id = await getUserId();
         if (id) setTaiKhoanId(Number(id));
      };
      loadUserId();
   }, [fetchProducts]);



   const handleNavigate = (item: Product) => {
      navigation.navigate("ProductDetail", { id: item.id });
   };

   const renderProduct = ({ item }: { item: Product }) => (
      <View style={styles.productCard}>
         <TouchableOpacity activeOpacity={0.8} onPress={() => handleNavigate(item)}>
            <Image source={{ uri: item.hinhAnhDaiDien }} style={styles.productImage} />
            <View style={{ paddingHorizontal: 6, paddingVertical: 4 }}>
               <Text style={styles.productName} numberOfLines={1}>
                  {item.tenSanPham}
               </Text>
               <Text style={styles.productPrice}>{item.gia.toLocaleString("vi-VN")} ₫</Text>
            </View>
         </TouchableOpacity>

         {/* 🛒 Nút giỏ hàng */}
         <TouchableOpacity
            style={styles.cartButton}
            onPress={() => {
               setSelectedProduct({
                  id: item.id,
                  tenSanPham: item.tenSanPham,
                  gia: item.gia,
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
   productImage: { width: "100%", height: 130, borderRadius: 8 },
   productName: { fontSize: 14, fontWeight: "600", color: "#333", marginTop: 6 },
   productPrice: { fontSize: 14, fontWeight: "bold", color: "#ff6600", marginTop: 4 },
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
