import React, { createContext, useContext, useState, useEffect } from 'react';
import { FoodItem, CartItem } from '../types';

interface CartContextType {
    cartItems: CartItem[];
    addItem: (item: FoodItem) => void;
    removeItem: (id: string) => void;
    updateQuantity: (id: string, delta: number) => void;
    clearCart: () => void;
    totalItems: number;
    subtotal: number;
    totalSavings: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [cartItems, setCartItems] = useState<CartItem[]>(() => {
        const saved = localStorage.getItem('ecopantri_cart');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem('ecopantri_cart', JSON.stringify(cartItems));
    }, [cartItems]);

    const addItem = (item: FoodItem) => {
        setCartItems((prev) => {
            const existing = prev.find((i) => i.id === item.id);
            if (existing) {
                return prev.map((i) =>
                    i.id === item.id
                        ? { ...i, cartQuantity: Math.min(i.quantity, i.cartQuantity + 1) }
                        : i
                );
            }
            return [...prev, { ...item, cartQuantity: 1 }];
        });
    };

    const removeItem = (id: string) => {
        setCartItems((prev) => prev.filter((i) => i.id !== id));
    };

    const updateQuantity = (id: string, delta: number) => {
        setCartItems((prev) =>
            prev
                .map((item) => {
                    if (item.id === id) {
                        const newQty = Math.max(0, Math.min(item.quantity, item.cartQuantity + delta));
                        if (newQty === 0) return null;
                        return { ...item, cartQuantity: newQty };
                    }
                    return item;
                })
                .filter((i): i is CartItem => i !== null)
        );
    };

    const clearCart = () => setCartItems([]);

    const totalItems = cartItems.reduce((sum, item) => sum + Number(item.cartQuantity || 0), 0);
    const subtotal = cartItems.reduce((sum, item) => sum + (Number(item.discountedPrice || 0) * Number(item.cartQuantity || 0)), 0);
    const totalSavings = cartItems.reduce(
        (sum, item) => sum + ((Number(item.originalPrice || 0) - Number(item.discountedPrice || 0)) * Number(item.cartQuantity || 0)),
        0
    );

    return (
        <CartContext.Provider
            value={{
                cartItems,
                addItem,
                removeItem,
                updateQuantity,
                clearCart,
                totalItems,
                subtotal,
                totalSavings,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};
