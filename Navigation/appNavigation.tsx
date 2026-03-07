import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import LoginScreen from "../Screen/Login/LoginScreen";
import RegisterScreen from "../Screen/Login/RegisterScreen";
import HomeScreem from "../Screen/Home/HomeScreen";
import ForgotPasswordScreen from "../Screen/Login/ForgotPasswordScreen";
import SendOtpScreen from "../Screen/Login/SendOtpScreen";
import CartScreen from "../Screen/Cart/CartScreem";
import ProductDetailScreen from "../Screen/Home/ProductDetailScreen";
import { Ionicons } from "@expo/vector-icons";
import PayScreen from "../Screen/Pay/PayScreen";
import NotificationScreen from "../Screen/Home/NotificationScreen";
import SearchScreen from "../Screen/Home/SearchScreen";
import UserProfileScreen from "../Screen/User/UserProfileScreen";
import OrderHistoryScreen from "../Screen/Order/OrderHistoryScreen";
import VoucherScreen from "../Screen/Voucher/VoucherScreen";
import AdminScreen from "../Screen/Admin/AdminScreen";
import AdminCategoryScreen from "../Screen/Admin/AdminCategoryScreen";
import AdminProductScreen from "../Screen/Admin/AdminProductScreen";
import AdminVoucherScreen from "../Screen/Admin/AdminVoucherScreen";
import AdminOrderScreen from "../Screen/Admin/AdminOrderScreen";
import AdminStatisticsScreen from "../Screen/Admin/AdminStatisticsScreen";
import AdminFavoriteScreen from "../Screen/Admin/AdminFavoriteScreen";

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

export const AppNavigation = () => {
    return (
        <NavigationContainer >
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                <Stack.Screen name="auth" component={AuthNavigation} />
                <Stack.Screen name="inapp" component={InAppStackNavigation} />
            </Stack.Navigator>
        </NavigationContainer>
    )
};


const AuthNavigation = () => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="login" component={LoginScreen} options={{ title: "Đăng nhập" }} />
            <Stack.Screen name="register" component={RegisterScreen} options={{ title: "Đăng ký" }} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{ title: " Quên mật khẩu" }} />
            <Stack.Screen name="ResetPassword" component={SendOtpScreen} options={{ title: "Gửi Otp" }} />
        </Stack.Navigator>
    );
};


const InAppTabs = () => (
    <Tab.Navigator
        screenOptions={({ route }) => ({
            headerShown: false,
            tabBarIcon: ({ focused, color, size }) => {
                let iconName: any;

                if (route.name === "Trang Chủ") {
                    iconName = focused ? "home" : "home-outline";
                } else if (route.name === "Giỏ Hàng") {
                    iconName = focused ? "cart" : "cart-outline";
                } else if (route.name === "Thông Báo") {
                    iconName = focused ? "notifications" : "notifications-outline"; // 🔔 Icon thông báo
                } else if (route.name === "Người dùng") {
                    iconName = focused ? "person" : "person-outline"; // 👤 Icon người dùng
                }

                return <Ionicons name={iconName} size={size} color={color} />;
            },
            tabBarActiveTintColor: "#007AFF",
            tabBarInactiveTintColor: "gray",
        })}
    >
        <Tab.Screen name="Trang Chủ" component={HomeStackNavigation} />
        <Tab.Screen
            name="Giỏ Hàng"
            component={CartScreen}
            options={{
                title: "Giỏ hàng",
            }}
        />
        <Tab.Screen
            name="Thông Báo"
            component={NotificationScreen}
            options={{
                title: "Thông báo",
            }}
        />
        <Tab.Screen
            name="Người dùng"
            component={UserProfileScreen}
            options={{
                title: "Người dùng",
            }}
        />
    </Tab.Navigator>
);

const InAppStackNavigation = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs" component={InAppTabs} />
        <Stack.Screen name="Pay" component={PayScreen} />
        <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} />
        <Stack.Screen name="Voucher" component={VoucherScreen} />
        <Stack.Screen name="Admin" component={AdminScreen} />
        <Stack.Screen name="AdminCategory" component={AdminCategoryScreen} />
        <Stack.Screen name="AdminProduct" component={AdminProductScreen} />
        <Stack.Screen name="AdminVoucher" component={AdminVoucherScreen} />
        <Stack.Screen name="AdminOrder" component={AdminOrderScreen} />
        <Stack.Screen name="AdminStatistics" component={AdminStatisticsScreen} />
        <Stack.Screen name="AdminFavorite" component={AdminFavoriteScreen} />
    </Stack.Navigator>
);

const HomeStackNavigation = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Home" component={HomeScreem} />
        <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
        <Stack.Screen name="Pay" component={PayScreen} />
        <Stack.Screen
            name="SearchScreen"
            component={SearchScreen}
            options={{ title: "Tìm kiếm sản phẩm" }}
        />
    </Stack.Navigator>
);

