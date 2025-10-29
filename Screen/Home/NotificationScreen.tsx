import React, { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, ActivityIndicator, FlatList, TouchableOpacity, Alert, RefreshControl, } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { getUserId } from "../../Data/repositories/GioHang";
import { deleteThongBao, getThongBao, getThongBaoDetail, ThongBao, } from "../../Data/repositories/ThongBao";

export default function NotificationScreen() {
    const [loading, setLoading] = useState(true);
    const [thongBaos, setThongBaos] = useState<ThongBao[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [taiKhoanId, setTaiKhoanId] = useState<number | null>(null);

    const fetchThongBaos = useCallback(async (userId: number) => {
        try {
            setLoading(true);
            const data = await getThongBao(userId);
            setThongBaos(data || []); // tránh undefined
        } catch (error) {
            console.error("Lỗi lấy thông báo:", error);
            Alert.alert("Lỗi", "Không thể tải danh sách thông báo");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const fetchUser = async () => {
            const id = await getUserId();
            if (id) {
                setTaiKhoanId(Number(id));
                await fetchThongBaos(Number(id));
            } else {
                Alert.alert("Lỗi", "Không tìm thấy tài khoản, vui lòng đăng nhập lại.");
                setLoading(false);
            }
        };
        fetchUser();
    }, [fetchThongBaos]);

    useFocusEffect(
        useCallback(() => {
            if (taiKhoanId) {
                fetchThongBaos(taiKhoanId);
            }
        }, [taiKhoanId, fetchThongBaos])
    );

    const onRefresh = async () => {
        if (!taiKhoanId) return;
        setRefreshing(true);
        await fetchThongBaos(taiKhoanId);
        setRefreshing(false);
    };

    const handleDetail = async (id: number) => {
        try {
            const detail = await getThongBaoDetail(id);
            Alert.alert(detail.tieuDe, detail.noiDung);
        } catch (error) {
            Alert.alert("Lỗi", "Không thể xem chi tiết thông báo");
        }
    };

    const handleDelete = async (id: number) => {
        Alert.alert("Xác nhận", "Bạn có muốn xóa thông báo này không?", [
            { text: "Hủy", style: "cancel" },
            {
                text: "Xóa",
                style: "destructive",
                onPress: async () => {
                    try {
                        await deleteThongBao(id);
                        setThongBaos((prev) => prev.filter((item) => item.id !== id));
                        Alert.alert("Đã xóa", "Thông báo đã được xóa thành công");
                    } catch (error) {
                        Alert.alert("Lỗi", "Không thể xóa thông báo");
                    }
                },
            },
        ]);
    };

    const renderItem = ({ item }: { item: ThongBao }) => (
        <View style={[styles.card, item.daXem ? styles.read : styles.unread]}>
            <TouchableOpacity
                style={{ flex: 1 }}
                onPress={() => handleDetail(item.id)}
            >
                <Text style={styles.title}>{item.tieuDe}</Text>
                <Text style={styles.content} numberOfLines={2}>
                    {item.noiDung}
                </Text>
                <Text style={styles.date}>
                    {new Date(item.ngayTao).toLocaleString("vi-VN")}
                </Text>
            </TouchableOpacity>

            {/* Nút xoá */}
            <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDelete(item.id)}
            >
                <Text style={styles.deleteText}>🗑️</Text>
            </TouchableOpacity>
        </View>
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007BFF" />
                <Text>Đang tải thông báo...</Text>
            </View>
        );
    }

    if (!thongBaos || thongBaos.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>📭 Không có thông báo nào</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.header}>🔔 Thông báo của bạn</Text>
            <FlatList
                data={thongBaos}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderItem}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f5f5f5", padding: 15 },
    header: { fontSize: 22, fontWeight: "bold", marginBottom: 10 },
    loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
    emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
    emptyText: { fontSize: 18, color: "#666" },
    card: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fff",
        padding: 12,
        borderRadius: 10,
        marginBottom: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2,
    },
    unread: { borderLeftColor: "#007BFF", borderLeftWidth: 5 },
    read: { opacity: 0.85 },
    title: { fontSize: 16, fontWeight: "600", color: "#333" },
    content: { fontSize: 14, color: "#555", marginTop: 4 },
    date: { fontSize: 12, color: "#999", marginTop: 5, textAlign: "right" },
    deleteButton: { paddingHorizontal: 10 },
    deleteText: { fontSize: 18, color: "red" },
});
