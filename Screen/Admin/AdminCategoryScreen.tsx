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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { layTatCaDanhMuc, taoDanhMuc, capNhatDanhMuc, xoaDanhMuc, DanhMuc } from "../../Data/repositories/Category";

export default function AdminCategoryScreen() {
    const navigation = useNavigation<any>();
    const [loading, setLoading] = useState(true);
    const [categories, setCategories] = useState<DanhMuc[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingCategory, setEditingCategory] = useState<DanhMuc | null>(null);
    const [formData, setFormData] = useState({ tenDanhMuc: "", moTa: "" });
    const [saving, setSaving] = useState(false);

    useFocusEffect(
        React.useCallback(() => {
            loadCategories();
        }, [])
    );

    const loadCategories = async () => {
        setLoading(true);
        try {
            const res = await layTatCaDanhMuc();
            if (res.success && res.data) {
                setCategories(res.data);
            } else {
                Alert.alert("Lỗi", res.message || "Không thể tải danh sách danh mục");
            }
        } catch (error) {
            console.error("Lỗi khi load danh mục:", error);
            Alert.alert("Lỗi", "Đã xảy ra lỗi khi tải danh sách");
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setEditingCategory(null);
        setFormData({ tenDanhMuc: "", moTa: "" });
        setModalVisible(true);
    };

    const handleEdit = (category: DanhMuc) => {
        setEditingCategory(category);
        setFormData({
            tenDanhMuc: category.tenDanhMuc,
            moTa: category.moTa || "",
        });
        setModalVisible(true);
    };

    const handleSave = async () => {
        if (!formData.tenDanhMuc.trim()) {
            Alert.alert("Lỗi", "Vui lòng nhập tên danh mục");
            return;
        }

        setSaving(true);
        try {
            let res;
            if (editingCategory) {
                res = await capNhatDanhMuc(editingCategory.id, formData);
            } else {
                res = await taoDanhMuc(formData);
            }

            if (res.success) {
                Alert.alert("Thành công", res.message || "Đã lưu danh mục", [
                    {
                        text: "OK",
                        onPress: () => {
                            setModalVisible(false);
                            loadCategories();
                        },
                    },
                ]);
            } else {
                Alert.alert("Lỗi", res.message || "Không thể lưu danh mục");
            }
        } catch (error) {
            console.error("Lỗi khi lưu:", error);
            Alert.alert("Lỗi", "Đã xảy ra lỗi khi lưu");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = (category: DanhMuc) => {
        Alert.alert(
            "Xác nhận",
            `Bạn có chắc chắn muốn xóa danh mục "${category.tenDanhMuc}"?`,
            [
                { text: "Hủy", style: "cancel" },
                {
                    text: "Xóa",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            const res = await xoaDanhMuc(category.id);
                            if (res.success) {
                                Alert.alert("Thành công", res.message || "Đã xóa danh mục");
                                loadCategories();
                            } else {
                                Alert.alert("Lỗi", res.message || "Không thể xóa danh mục");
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
                <Text style={styles.headerTitle}>Quản lý danh mục</Text>
                <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
                    <Ionicons name="add" size={24} color="#007AFF" />
                </TouchableOpacity>
            </View>

            {/* List */}
            <ScrollView style={styles.scrollView}>
                {categories.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="folder-outline" size={64} color="#ccc" />
                        <Text style={styles.emptyText}>Chưa có danh mục nào</Text>
                    </View>
                ) : (
                    categories.map((category) => (
                        <View key={category.id} style={styles.categoryCard}>
                            <View style={styles.categoryInfo}>
                                <Text style={styles.categoryName}>{category.tenDanhMuc}</Text>
                                {category.moTa && <Text style={styles.categoryDesc}>{category.moTa}</Text>}
                            </View>
                            <View style={styles.actionButtons}>
                                <TouchableOpacity
                                    style={styles.editButton}
                                    onPress={() => handleEdit(category)}
                                >
                                    <Ionicons name="pencil" size={20} color="#007AFF" />
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.deleteButton}
                                    onPress={() => handleDelete(category)}
                                >
                                    <Ionicons name="trash" size={20} color="#ff3b30" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>

            {/* Modal Form */}
            <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {editingCategory ? "Sửa danh mục" : "Thêm danh mục"}
                            </Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <Ionicons name="close" size={24} color="#333" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.form}>
                            <Text style={styles.label}>Tên danh mục *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Nhập tên danh mục"
                                value={formData.tenDanhMuc}
                                onChangeText={(text) => setFormData({ ...formData, tenDanhMuc: text })}
                            />

                            <Text style={styles.label}>Mô tả</Text>
                            <TextInput
                                style={[styles.input, styles.textArea]}
                                placeholder="Nhập mô tả"
                                multiline
                                numberOfLines={4}
                                value={formData.moTa}
                                onChangeText={(text) => setFormData({ ...formData, moTa: text })}
                            />

                            <View style={styles.modalButtons}>
                                <TouchableOpacity
                                    style={[styles.modalButton, styles.cancelButton]}
                                    onPress={() => setModalVisible(false)}
                                    disabled={saving}
                                >
                                    <Text style={styles.cancelButtonText}>Hủy</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.modalButton, styles.saveButton]}
                                    onPress={handleSave}
                                    disabled={saving}
                                >
                                    {saving ? (
                                        <ActivityIndicator size="small" color="#fff" />
                                    ) : (
                                        <Text style={styles.saveButtonText}>Lưu</Text>
                                    )}
                                </TouchableOpacity>
                            </View>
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
    categoryCard: {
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
    categoryInfo: {
        flex: 1,
    },
    categoryName: {
        fontSize: 16,
        fontWeight: "600",
        color: "#333",
        marginBottom: 5,
    },
    categoryDesc: {
        fontSize: 14,
        color: "#666",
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
    form: {
        gap: 15,
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#333",
    },
    input: {
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        backgroundColor: "#fff",
    },
    textArea: {
        height: 100,
        textAlignVertical: "top",
    },
    modalButtons: {
        flexDirection: "row",
        gap: 10,
        marginTop: 10,
    },
    modalButton: {
        flex: 1,
        padding: 15,
        borderRadius: 8,
        alignItems: "center",
    },
    cancelButton: {
        backgroundColor: "#f0f0f0",
    },
    cancelButtonText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#666",
    },
    saveButton: {
        backgroundColor: "#007AFF",
    },
    saveButtonText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#fff",
    },
});

