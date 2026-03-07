import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    Modal,
    Alert,
    ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { layDanhGiaTheoUserVaSanPham, taoHoacCapNhatDanhGia, DanhGia } from "../Data/repositories/DanhGia";

interface ReviewFormProps {
    visible: boolean;
    onClose: () => void;
    taiKhoanId: number;
    sanPhamId: number;
    tenSanPham: string;
    onSuccess?: () => void;
}

export default function ReviewForm({
    visible,
    onClose,
    taiKhoanId,
    sanPhamId,
    tenSanPham,
    onSuccess,
}: ReviewFormProps) {
    const [soSao, setSoSao] = useState(0);
    const [noiDung, setNoiDung] = useState("");
    const [loading, setLoading] = useState(false);
    const [existingReview, setExistingReview] = useState<DanhGia | null>(null);
    const [loadingReview, setLoadingReview] = useState(false);

    useEffect(() => {
        if (visible) {
            loadExistingReview();
        }
    }, [visible, taiKhoanId, sanPhamId]);

    const loadExistingReview = async () => {
        setLoadingReview(true);
        try {
            const res = await layDanhGiaTheoUserVaSanPham(taiKhoanId, sanPhamId);
            if (res.success && res.data) {
                setExistingReview(res.data);
                setSoSao(res.data.soSao || 0);
                setNoiDung(res.data.noiDung || "");
            } else {
                setExistingReview(null);
                setSoSao(0);
                setNoiDung("");
            }
        } catch (error) {
            console.error("Lỗi khi load đánh giá:", error);
        } finally {
            setLoadingReview(false);
        }
    };

    const handleSubmit = async () => {
        if (soSao === 0) {
            Alert.alert("Thông báo", "Vui lòng chọn số sao đánh giá");
            return;
        }

        setLoading(true);
        try {
            const res = await taoHoacCapNhatDanhGia({
                taiKhoanId,
                sanPhamId,
                soSao,
                noiDung: noiDung.trim(),
            });

            if (res.success) {
                Alert.alert("Thành công", res.message || "Đánh giá đã được lưu", [
                    {
                        text: "OK",
                        onPress: () => {
                            onClose();
                            if (onSuccess) onSuccess();
                        },
                    },
                ]);
            } else {
                Alert.alert("Lỗi", res.message || "Không thể lưu đánh giá");
            }
        } catch (error) {
            console.error("Lỗi khi lưu đánh giá:", error);
            Alert.alert("Lỗi", "Đã xảy ra lỗi khi lưu đánh giá");
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setSoSao(0);
        setNoiDung("");
        setExistingReview(null);
        onClose();
    };

    const renderStars = () => {
        return (
            <View style={styles.starsContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                    <TouchableOpacity
                        key={star}
                        onPress={() => setSoSao(star)}
                        style={styles.starButton}
                    >
                        <Ionicons
                            name={star <= soSao ? "star" : "star-outline"}
                            size={32}
                            color={star <= soSao ? "#FFD700" : "#ccc"}
                        />
                    </TouchableOpacity>
                ))}
            </View>
        );
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <View style={styles.header}>
                        <Text style={styles.title}>Đánh giá sản phẩm</Text>
                        <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                            <Ionicons name="close" size={24} color="#333" />
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.productName}>{tenSanPham}</Text>

                    {loadingReview ? (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="small" color="#007AFF" />
                        </View>
                    ) : (
                        <>
                            <View style={styles.ratingSection}>
                                <Text style={styles.label}>Chọn số sao *</Text>
                                {renderStars()}
                                {soSao > 0 && (
                                    <Text style={styles.ratingText}>
                                        {soSao === 1
                                            ? "Rất không hài lòng"
                                            : soSao === 2
                                            ? "Không hài lòng"
                                            : soSao === 3
                                            ? "Bình thường"
                                            : soSao === 4
                                            ? "Hài lòng"
                                            : "Rất hài lòng"}
                                    </Text>
                                )}
                            </View>

                            <View style={styles.contentSection}>
                                <Text style={styles.label}>Nội dung đánh giá</Text>
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="Viết đánh giá của bạn về sản phẩm này..."
                                    placeholderTextColor="#999"
                                    multiline
                                    numberOfLines={6}
                                    value={noiDung}
                                    onChangeText={setNoiDung}
                                    textAlignVertical="top"
                                />
                            </View>

                            <View style={styles.buttonContainer}>
                                <TouchableOpacity
                                    style={[styles.button, styles.cancelButton]}
                                    onPress={handleClose}
                                    disabled={loading}
                                >
                                    <Text style={styles.cancelButtonText}>Hủy</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.button, styles.submitButton, loading && styles.disabledButton]}
                                    onPress={handleSubmit}
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <ActivityIndicator size="small" color="#fff" />
                                    ) : (
                                        <Text style={styles.submitButtonText}>
                                            {existingReview ? "Cập nhật" : "Gửi đánh giá"}
                                        </Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                        </>
                    )}
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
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
        maxHeight: "90%",
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 15,
    },
    title: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#333",
    },
    closeButton: {
        padding: 5,
    },
    productName: {
        fontSize: 16,
        fontWeight: "600",
        color: "#666",
        marginBottom: 20,
    },
    loadingContainer: {
        padding: 40,
        alignItems: "center",
    },
    ratingSection: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#333",
        marginBottom: 10,
    },
    starsContainer: {
        flexDirection: "row",
        justifyContent: "center",
        marginBottom: 10,
    },
    starButton: {
        padding: 5,
        marginHorizontal: 5,
    },
    ratingText: {
        fontSize: 14,
        color: "#666",
        textAlign: "center",
        marginTop: 5,
    },
    contentSection: {
        marginBottom: 20,
    },
    textInput: {
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 8,
        padding: 12,
        fontSize: 14,
        color: "#333",
        minHeight: 120,
        backgroundColor: "#f9f9f9",
    },
    buttonContainer: {
        flexDirection: "row",
        gap: 10,
    },
    button: {
        flex: 1,
        padding: 15,
        borderRadius: 8,
        alignItems: "center",
        justifyContent: "center",
    },
    cancelButton: {
        backgroundColor: "#f0f0f0",
    },
    cancelButtonText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#666",
    },
    submitButton: {
        backgroundColor: "#007AFF",
    },
    submitButtonText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#fff",
    },
    disabledButton: {
        opacity: 0.6,
    },
});

