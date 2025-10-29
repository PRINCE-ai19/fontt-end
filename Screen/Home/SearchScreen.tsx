import React, { useState } from "react";
import { View, TextInput, FlatList, Image, TouchableOpacity, Text, StyleSheet, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { searchProducts, Product } from "../../Data/repositories/SanPham";
import { useNavigation } from "@react-navigation/native";

export default function SearchScreen() {
    const [keyword, setKeyword] = useState("");
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<Product[]>([]);

    const navigation = useNavigation<any>();

    const handleSearch = async () => {
        if (!keyword.trim()) return;
        setLoading(true);
        const res = await searchProducts(keyword);
        if (res.success && res.data) {
            setResults(res.data ?? []);
        } else {
            setResults([]);
        }
        setLoading(false);
    };

    const handleNavigate = (item: Product) => {
        navigation.navigate("ProductDetail", { id: item.id });
    };

    return (
        <View style={styles.container}>
            {/* Thanh tìm kiếm */}
            <View style={styles.searchBar}>
                <Ionicons name="search" size={22} color="#999" />
                <TextInput
                    style={styles.input}
                    placeholder="Nhập từ khóa..."
                    value={keyword}
                    onChangeText={setKeyword}
                    returnKeyType="search"
                    onSubmitEditing={handleSearch}
                />
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#ff6600" style={{ marginTop: 20 }} />
            ) : (
                <FlatList
                    data={results}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <TouchableOpacity style={styles.card} onPress={() => handleNavigate(item)}>
                            <Image source={{ uri: item.hinhAnhDaiDien }} style={styles.image} />
                            <View style={styles.info}>
                                <Text style={styles.name}>{item.tenSanPham}</Text>
                                <Text style={styles.info}>Mô tả :{item.moTa}</Text>
                                <Text style={styles.info}>Thương hiệu :{item.thuongHieu}</Text>
                                <Text style={styles.price}>{item.gia.toLocaleString("vi-VN")} ₫</Text>
                            </View>
                        </TouchableOpacity>
                    )}
                    ListEmptyComponent={
                        <Text style={{ textAlign: "center", marginTop: 30, color: "#777" }}>
                            {keyword ? "Không tìm thấy sản phẩm nào." : "Nhập từ khóa để tìm kiếm."}
                        </Text>
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#fff", paddingHorizontal: 15, paddingTop: 10 },
    searchBar: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#f2f2f2",
        borderRadius: 25,
        paddingHorizontal: 12,
        height: 45,
    },
    input: { flex: 1, marginLeft: 8, fontSize: 16 },
    card: {
        flexDirection: "row",
        backgroundColor: "#fff",
        borderRadius: 10,
        elevation: 2,
        marginVertical: 8,
        padding: 8,
    },
    image: { width: 80, height: 80, borderRadius: 8 },
    info: { flex: 1, justifyContent: "center", marginLeft: 10 },
    name: { fontSize: 16, fontWeight: "600", color: "#333" },
    price: { fontSize: 14, color: "#ff6600", marginTop: 4 },
});
