import React, { createContext, useContext, useState } from "react";

interface CartContextType {
    cartCount: number;
    setCartCount: (count: number) => void;
}

export const CartContext = createContext<CartContextType>({
    cartCount: 0,
    setCartCount: () => { },
});

export const useCart = () => useContext(CartContext);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [cartCount, setCartCount] = useState(0);

    return (
        <CartContext.Provider value={{ cartCount, setCartCount }}>
            {children}
        </CartContext.Provider>
    );
};
