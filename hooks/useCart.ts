import { useState, useEffect, useCallback } from 'react';

interface CartItem {
  ma_SanPham: string;
  ma_BienThe: number;
  ten_SanPham: string;
  hinh_Anh: string;
  mau_Sac: string;
  kich_Thuoc: string;
  gia_Goc: number;
  gia_Giam: number;
  so_Luong: number;
  thanh_Tien: number;
}

interface CartData {
  ma_GioHang: number;
  ma_KhachHang: number;
  sanPhams: CartItem[];
  tong_So_Luong: number;
  tong_Tien: number;
}

export function useCart() {
  const [cartData, setCartData] = useState<CartData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get customer ID from localStorage
  const getCustomerId = useCallback((): number | null => {
    if (typeof window === 'undefined') return null;
    try {
      const authUser = localStorage.getItem('authUser');
      if (!authUser) return null;
      const user = JSON.parse(authUser);
      return user.ma_TaiKhoan || user.maKhachHang || user.ma_KhachHang || null;
    } catch {
      return null;
    }
  }, []);

  // Fetch cart data
  const fetchCart = useCallback(async () => {
    const customerId = getCustomerId();
    if (!customerId) {
      setCartData(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `https://localhost:7064/api/GioHang/view?maTaiKhoan=${customerId}`
      );
      const data = await response.json();

      if (!response.ok || data?.success === false) {
        // If cart is empty or doesn't exist, set to null
        if (response.status === 404) {
          setCartData(null);
          return;
        }
        throw new Error(data?.message || 'Không thể tải giỏ hàng');
      }

      setCartData(data?.data || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đã xảy ra lỗi');
      setCartData(null);
    } finally {
      setIsLoading(false);
    }
  }, [getCustomerId]);

  // Refresh cart
  const refreshCart = useCallback(() => {
    fetchCart();
  }, [fetchCart]);

  // Get cart item count
  const cartItemCount = cartData?.tong_So_Luong || 0;

  // Initialize cart on mount and when auth state changes
  useEffect(() => {
    fetchCart();

    // Listen for storage changes (login/logout)
    const handleStorageChange = () => {
      fetchCart();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', handleStorageChange);
      // Also listen for custom events if needed
      window.addEventListener('cartUpdated', handleStorageChange);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', handleStorageChange);
        window.removeEventListener('cartUpdated', handleStorageChange);
      }
    };
  }, [fetchCart]);

  return {
    cartData,
    cartItemCount,
    isLoading,
    error,
    refreshCart,
  };
}

