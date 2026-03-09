'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback
} from 'react';

export interface CartItem {
  id: number;
  name: string;
  price: number;
  image?: string;
  quantity: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: CartItem) => Promise<void>;
  updateQuantity: (id: number, delta: number) => Promise<void>;
  removeItem: (id: number) => Promise<void>;
  clearCart: () => Promise<void>;
  reloadCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | null>(null);

// ⚠️ tạm thời
const CUSTOMER_ID = 1;
const API_BASE = process.env.NEXT_PUBLIC_API_URL;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  /* ================= LOAD CART ================= */
  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);

      const res = await fetch(`${API_BASE}/api/cart/view/${CUSTOMER_ID}`, {
        cache: 'no-store'
      });

      if (!res.ok) throw new Error('Fetch cart failed');

      const data = await res.json();

      setCartItems(
        data.map((i: any) => ({
          id: i.ProductId,
          name: i.ProductName,
          price: i.Price,
          image: i.ImageUrl,
          quantity: i.Quantity
        }))
      );
    } catch (err) {
      console.error('❌ Cart load error', err);
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  /* ================= ADD ================= */
  const addToCart = async (item: CartItem) => {
    try {
      const res = await fetch(`${API_BASE}/api/cart/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          CustomerId: CUSTOMER_ID,
          ProductId: item.id,
          Quantity: item.quantity
        })
      });

      if (!res.ok) throw new Error('Add failed');

      await fetchCart();
    } catch (err) {
      console.error('❌ Add to cart failed', err);
      alert('Không thể thêm sản phẩm');
    }
  };

  /* ================= UPDATE +/- ================= */
  const updateQuantity = async (id: number, delta: number) => {
    try {
      await fetch(`${API_BASE}/api/cart/update`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          CustomerId: CUSTOMER_ID,
          ProductId: id,
          Delta: delta
        })
      });

      await fetchCart();
    } catch (err) {
      console.error('❌ Update quantity failed', err);
    }
  };

  /* ================= REMOVE ================= */
  const removeItem = async (id: number) => {
    try {
      await fetch(`${API_BASE}/api/cart/remove`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          CustomerId: CUSTOMER_ID,
          ProductId: id
        })
      });

      await fetchCart();
    } catch (err) {
      console.error('❌ Remove item failed', err);
    }
  };

/* ================= CLEAR CART ================= */
const clearCart = async () => {
  try {
    // Gọi API xóa giỏ hàng của Customer trong Database
    const res = await fetch(`${API_BASE}/api/cart/clear/${CUSTOMER_ID}`, {
      method: 'DELETE'
    });

    if (!res.ok) throw new Error('Không thể xóa giỏ hàng trên server');

    // Cập nhật lại giao diện ngay lập tức
    setCartItems([]);
    
    // Fetch lại một lần nữa cho chắc chắn đồng bộ
    await fetchCart(); 
  } catch (err) {
    console.error('❌ Lỗi khi làm trống giỏ hàng:', err);
    // Dù lỗi API vẫn nên set rỗng ở giao diện để tránh trải nghiệm xấu
    setCartItems([]); 
  }
};

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        reloadCart: fetchCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

/* ================= HOOK ================= */
export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return ctx;
};
