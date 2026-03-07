import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { layPhieuGiamGiaCoSan, PhieuGiamGia } from "../../Data/repositories/PhieuGiamGia";

export default function AdminVoucherScreen() {
    const navigation = useNavigation<any>();
    const [loading, setLoading] = useState(true);
    const [vouchers, setVouchers] = useState<PhieuGiamGia[]>([]);

    useFocusEffect(
        React.useCallback(() => {
            loadVouchers();
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [])
    );

    const loadVouchers = async () => {
        setLoading(true);
        try {
            const res = await layPhieuGiamGiaCoSan();
            if (res.success && res.data) {
                setVouchers(res.data);
            }
        } catch (error) {
            console.error("Lỗi khi load phiếu giảm giá:", error);
        } finally {
            setLoading(false);
        }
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
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Quản lý phiếu giảm giá</Text>
            </View>

            <ScrollView style={styles.scrollView}>
                <View style={styles.comingSoonContainer}>
                    <Ionicons name="ticket-outline" size={64} color="#ccc" />
                    <Text style={styles.comingSoonText}>Tính năng đang được phát triển</Text>
                    <Text style={styles.comingSoonSubText}>
                        Vui lòng sử dụng API hoặc web admin để quản lý phiếu giảm giá
                    </Text>
                </View>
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
    header: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fff",
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#e0e0e0",
    },
    backButton: {
        padding: 5,
        marginRight: 15,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#333",
    },
    scrollView: {
        flex: 1,
    },
    comingSoonContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 40,
        minHeight: 400,
    },
    comingSoonText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#333",
        marginTop: 20,
        textAlign: "center",
    },
    comingSoonSubText: {
        fontSize: 14,
        color: "#666",
        marginTop: 10,
        textAlign: "center",
    },
});

