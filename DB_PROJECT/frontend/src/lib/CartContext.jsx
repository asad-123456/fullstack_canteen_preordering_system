import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState({});

  const updateQuantity = (item, delta) => {
    setCartItems((prev) => {
      const currentQty = prev[item.id]?.quantity || 0;
      let newQty = currentQty + delta;
      
      // Stock limit check
      if (delta > 0 && item.stock !== undefined && newQty > item.stock) {
        return prev;
      }

      newQty = Math.max(0, newQty);
      
      const newState = { ...prev };
      if (newQty === 0) {
        delete newState[item.id];
      } else {
        newState[item.id] = { ...item, quantity: newQty };
      }
      return newState;
    });
  };

  const removeItem = (id) => {
    setCartItems((prev) => {
      const newState = { ...prev };
      delete newState[id];
      return newState;
    });
  };

  const clearCart = () => {
    setCartItems({});
  };

  const cartTotal = Object.values(cartItems).reduce(
    (sum, item) => sum + item.price * item.quantity, 
    0
  );
  
  const cartCount = Object.values(cartItems).reduce(
    (sum, item) => sum + item.quantity, 
    0
  );

  return (
    <CartContext.Provider value={{ 
      cartItems, 
      updateQuantity, 
      removeItem,
      clearCart,
      cartTotal, 
      cartCount 
    }}>
      {children}
    </CartContext.Provider>
  );
};
