import api from "../api/Api";

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data?: T;
}

export interface Product {
    id: number;
    tenSanPham: string;
    thuongHieu: string;
    gia: number;
    giaGiam?: number;
    moTa: string;
    soLuongTon: number;
    ngayThem: string;
    danhMuc: string;
    hinhAnhDaiDien: string;
    phanTramGiam?: number;
    giaSauGiam?: number;
}

export interface ProductDetail {
    id: number;
    tenSanPham: string;
    gia: number;
    moTa: string;
    soLuongTon: number;
    thuongHieu: string;
    danhMuc: string;
    hinhAnhList: string[];
}


export interface ProductCategory {
    id: number;
    tenSanPham: string;
    thuongHieu: string;
    gia: number;
    giaGiam?: number;
    moTa: string;
    soLuongTon: number;
    ngayThem: string;
    danhMuc: string;
    anhDaiDien: string;
}

export const layTatCaSanPham = async (): Promise<ApiResponse<Product[]>> => {
    try {
        const res = await api.get(`/api/Product`);

        // Kiểm tra nếu server trả về đúng cấu trúc
        if (res.data && Array.isArray(res.data.data)) {
            return res.data;
        }

        // Nếu server chỉ trả về mảng
        if (Array.isArray(res.data)) {
            return {
                success: true,
                message: "Lấy sản phẩm thành công",
                data: res.data,
            };
        }

        // Nếu trả về object nhưng không có success
        return {
            success: true,
            message: "Dữ liệu sản phẩm không có dạng chuẩn",
            data: [],
        };
    } catch (e: any) {
        console.error(" Lỗi khi tải sản phẩm:", e);
        return {
            success: false,
            message: "Không thể tải danh sách sản phẩm. Vui lòng thử lại sau.",
            data: [],
        };
    }
};


export const laySanPhamTheoDanhMuc = async (categoryId: number): Promise<ApiResponse<ProductCategory[]>> => {
    try {
        const res = await api.get(`/api/Product/category/${categoryId}`);

        if (res.data && Array.isArray(res.data.data)) {
            return res.data;
        }

        if (Array.isArray(res.data)) {
            return {
                success: true,
                message: "Lấy sản phẩm theo danh mục thành công",
                data: res.data,
            };
        }

        return {
            success: false,
            message: "Không có dữ liệu sản phẩm trong danh mục này",
            data: [],
        };
    } catch (e: any) {
        console.error(" Lỗi khi lấy chi tiết sản phẩm:", e);
        return {
            success: false,
            message: "Không thể tải chi tiết sản phẩm.",
        };

    }

};

export const layChiTietSanPham = async (id: number): Promise<ApiResponse<ProductDetail>> => {
    try {
        const res = await api.get(`/api/Product/${id}`);
        return res.data;
    } catch (e: any) {
        console.error("Lỗi khi lấy chi tiết sản phẩm:", e.message);
        return {
            success: false,
            message: "Không thể tải chi tiết sản phẩm.",
        };
    }
};

export const searchProducts = async (keyword: string): Promise<ApiResponse<Product[]>> => {

    try {
        const res = await api.get<ApiResponse<Product[]>>(`/api/Product/search`, {
            params: { keyword },
        });
        return res.data;
    } catch (e: any) {
        if (e.res) {
            return e.res.data;

        }
        return {
            success: false,
            message: "không kết nối với máy chủ.",
            data: [] as Product[],
        };
    }
};

/**
 * Xóa sản phẩm
 */
export const xoaSanPham = async (id: number): Promise<ApiResponse<void>> => {
    try {
        const res = await api.delete(`/api/Product/${id}`);
        const json = res.data;

        if (json?.Success !== undefined || json?.success) {
            return {
                success: json.Success ?? json.success ?? true,
                message: json.Message ?? json.message ?? "",
            };
        }

        return {
            success: false,
            message: json?.Message ?? json?.message ?? "Dữ liệu trả về sai định dạng.",
        };
    } catch (error: any) {
        console.error("Lỗi khi xóa sản phẩm:", error);
        return {
            success: false,
            message: error.response?.data?.Message || error.response?.data?.message || "Không thể xóa sản phẩm.",
        };
    }
};