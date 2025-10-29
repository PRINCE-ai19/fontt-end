import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../Data/context/CartContext";
import { useNavigation } from "@react-navigation/native";

export default function CartIcon() {
    const { cartCount } = useCart();
    const navigation = useNavigation<any>();

    return (
        <TouchableOpacity
            onPress={() => navigation.navigate("CartScreen")}
            style={{ marginRight: 15 }}
        >
            <View>
                <Ionicons name="cart-outline" size={28} color="#333" />
                {cartCount > 0 && (
                    <View
                        style={{
                            position: "absolute",
                            right: -6,
                            top: -4,
                            backgroundColor: "red",
                            borderRadius: 10,
                            paddingHorizontal: 5,
                            paddingVertical: 1,
                        }}
                    >
                        <Text style={{ color: "#fff", fontSize: 12, fontWeight: "bold" }}>
                            {cartCount}
                        </Text>
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );
}
