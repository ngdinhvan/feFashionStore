'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/hooks/useCart';

export default function CartPage() {
  const router = useRouter();
  const { cartData, isLoading, error, refreshCart } = useCart();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [updatingItems, setUpdatingItems] = useState<Set<string>>(new Set());
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [voucherCode, setVoucherCode] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isProcessingCOD, setIsProcessingCOD] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  useEffect(() => {
    const updateAuthState = () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
      setIsAuthenticated(!!token);
      if (!token) {
        router.push('/login');
      }
    };

    updateAuthState();
  }, [router]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const getCustomerId = (): number | null => {
    if (typeof window === 'undefined') return null;
    try {
      const authUser = localStorage.getItem('authUser');
      if (!authUser) return null;
      const user = JSON.parse(authUser);
      return user.ma_TaiKhoan || user.maKhachHang || user.ma_KhachHang || null;
    } catch {
      return null;
    }
  };

  const handleUpdateQuantity = async (
    maSanPham: string,
    maBienThe: number,
    newQuantity: number
  ) => {
    if (newQuantity < 1) {
      setUpdateError('Số lượng phải lớn hơn 0');
      setTimeout(() => setUpdateError(null), 3000);
      return;
    }

    const customerId = getCustomerId();
    if (!customerId) {
      setUpdateError('Vui lòng đăng nhập');
      router.push('/login');
      return;
    }

    const itemKey = `${maSanPham}-${maBienThe}`;
    setUpdatingItems((prev) => new Set(prev).add(itemKey));
    setUpdateError(null);

    try {
      const url = `https://localhost:7064/api/GioHang/${customerId}/update?maSanPham=${maSanPham}&soLuong=${newQuantity}&maBienThe=${maBienThe}`;
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!response.ok || data?.success === false) {
        throw new Error(data?.message || 'Không thể cập nhật số lượng');
      }

      refreshCart();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('cartUpdated'));
      }
    } catch (err) {
      setUpdateError(err instanceof Error ? err.message : 'Đã xảy ra lỗi');
      setTimeout(() => setUpdateError(null), 3000);
    } finally {
      setUpdatingItems((prev) => {
        const next = new Set(prev);
        next.delete(itemKey);
        return next;
      });
    }
  };

  const handleCheckout = async () => {
    if (!cartData || !cartData.sanPhams || cartData.sanPhams.length === 0) {
      setPaymentError('Giỏ hàng của bạn đang trống');
      return;
    }

    const customerId = getCustomerId();
    if (!customerId) {
      setPaymentError('Vui lòng đăng nhập để thanh toán');
      router.push('/login');
      return;
    }

    setIsProcessingPayment(true);
    setPaymentError(null);

    try {
      const response = await fetch('https://localhost:7064/api/ThanhToan/thanh-toan-vnpay', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          maKhachHang: customerId,
          maVoucher: voucherCode.trim() || null,
        }),
      });

      const data = await response.json();

      if (!response.ok || data?.success === false) {
        throw new Error(data?.message || 'Không thể tạo yêu cầu thanh toán');
      }

      const paymentUrl = data?.data?.paymentUrl;
      if (!paymentUrl) {
        throw new Error('Không nhận được liên kết thanh toán từ VNPAY');
      }

      window.location.href = paymentUrl;
    } catch (err) {
      setPaymentError(err instanceof Error ? err.message : 'Đã xảy ra lỗi khi thanh toán');
      setTimeout(() => setPaymentError(null), 5000);
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleCheckoutCOD = async () => {
    if (!cartData || !cartData.sanPhams || cartData.sanPhams.length === 0) {
      setPaymentError('Giỏ hàng của bạn đang trống');
      return;
    }

    const customerId = getCustomerId();
    if (!customerId) {
      setPaymentError('Vui lòng đăng nhập để thanh toán');
      router.push('/login');
      return;
    }

    setIsProcessingCOD(true);
    setPaymentError(null);

    try {
      const response = await fetch('https://localhost:7064/api/ThanhToan/thanh-toan-cod', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          maKhachHang: customerId,
          maVoucher: voucherCode.trim() || null,
        }),
      });

      const data = await response.json();

      if (!response.ok || data?.success === false) {
        throw new Error(data?.message || 'Không thể đặt hàng COD');
      }

      const orderCode = data?.data?.maDonHang;
      const totalAmount = data?.data?.tongThanhToan;

      setVoucherCode('');
      refreshCart();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('cartUpdated'));
      }

      const params = new URLSearchParams();
      if (orderCode) params.set('maDonHang', orderCode);
      if (typeof totalAmount === 'number') params.set('tongThanhToan', totalAmount.toString());
      params.set('paymentMethod', 'COD');
      router.push(`/order-success?${params.toString()}`);
    } catch (err) {
      setPaymentError(err instanceof Error ? err.message : 'Đã xảy ra lỗi khi đặt hàng COD');
    } finally {
      setIsProcessingCOD(false);
    }
  };

  if (!isAuthenticated) {
    return null; // Will redirect to login
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin h-12 w-12 border-4 border-gray-200 border-t-red-500 rounded-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white border border-gray-200 rounded-lg p-8 text-center space-y-4 max-w-md">
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => refreshCart()}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
          >
            Thử lại
          </button>
          <Link
            href="/"
            className="block px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 transition"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  if (!cartData || !cartData.sanPhams || cartData.sanPhams.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <Link href="/" className="text-2xl font-bold text-red-600">
                YODY
              </Link>
              <Link href="/" className="text-gray-600 hover:text-red-600">
                Tiếp tục mua sắm
              </Link>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-16">
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="text-6xl mb-4">🛒</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Giỏ hàng của bạn đang trống</h2>
            <p className="text-gray-600 mb-6">Hãy thêm sản phẩm vào giỏ hàng để tiếp tục mua sắm</p>
            <Link
              href="/"
              className="inline-block px-6 py-3 bg-red-600 text-white rounded-full font-semibold hover:bg-red-700 transition"
            >
              Mua sắm ngay
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-2xl font-bold text-red-600">
              YODY
            </Link>
            <Link href="/" className="text-gray-600 hover:text-red-600">
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Giỏ hàng của bạn</h1>

        {updateError && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {updateError}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartData.sanPhams.map((item, index) => (
              <div
                key={`${item.ma_SanPham}-${item.ma_BienThe}-${index}`}
                className="bg-white rounded-lg shadow-sm p-6 flex flex-col sm:flex-row gap-4"
              >
                {/* Product Image */}
                <Link
                  href={`/productdetail/${item.ma_SanPham}`}
                  className="relative w-full sm:w-32 h-40 sm:h-32 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0"
                >
                  <Image
                    src={item.hinh_Anh}
                    alt={item.ten_SanPham}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, 128px"
                  />
                </Link>

                {/* Product Info */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <Link
                      href={`/productdetail/${item.ma_SanPham}`}
                      className="text-lg font-semibold text-gray-800 hover:text-red-600 transition mb-2"
                    >
                      {item.ten_SanPham}
                    </Link>
                    <div className="flex flex-wrap gap-2 text-sm text-gray-600 mb-2">
                      <span className="px-2 py-1 bg-gray-100 rounded">
                        Màu: {item.mau_Sac}
                      </span>
                      <span className="px-2 py-1 bg-gray-100 rounded">
                        Size: {item.kich_Thuoc}
                      </span>
                    </div>
                  </div>

                  {/* Price and Quantity */}
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-red-600">
                          {formatPrice(item.gia_Giam || item.gia_Goc)}
                        </span>
                        {item.gia_Giam && item.gia_Giam < item.gia_Goc && (
                          <span className="text-sm text-gray-400 line-through">
                            {formatPrice(item.gia_Goc)}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-sm text-gray-500">Số lượng:</span>
                        <div className="flex items-center gap-1 border border-gray-300 rounded">
                          <button
                            onClick={() =>
                              handleUpdateQuantity(
                                item.ma_SanPham,
                                item.ma_BienThe,
                                item.so_Luong - 1
                              )
                            }
                            disabled={
                              updatingItems.has(`${item.ma_SanPham}-${item.ma_BienThe}`) ||
                              item.so_Luong <= 1
                            }
                            className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
                          >
                            −
                          </button>
                          <span className="px-3 py-1 min-w-[3rem] text-center text-sm font-medium">
                            {updatingItems.has(`${item.ma_SanPham}-${item.ma_BienThe}`) ? (
                              <span className="animate-pulse">...</span>
                            ) : (
                              item.so_Luong
                            )}
                          </span>
                          <button
                            onClick={() =>
                              handleUpdateQuantity(
                                item.ma_SanPham,
                                item.ma_BienThe,
                                item.so_Luong + 1
                              )
                            }
                            disabled={updatingItems.has(`${item.ma_SanPham}-${item.ma_BienThe}`)}
                            className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Thành tiền</p>
                      <p className="text-xl font-bold text-gray-800">
                        {formatPrice(item.thanh_Tien)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-24">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Tóm tắt đơn hàng</h2>
              
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mã voucher (nếu có)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={voucherCode}
                    onChange={(e) => setVoucherCode(e.target.value)}
                    placeholder="Nhập mã voucher"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  {voucherCode && (
                    <button
                      onClick={() => setVoucherCode('')}
                      className="px-3 py-2 text-sm border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition"
                    >
                      Xóa
                    </button>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Để trống nếu bạn không sử dụng voucher.
                </p>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Tổng số lượng:</span>
                  <span className="font-semibold">{cartData.tong_So_Luong} sản phẩm</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tạm tính:</span>
                  <span className="font-semibold">{formatPrice(cartData.tong_Tien)}</span>
                </div>
                <div className="border-t border-gray-200 pt-3">
                  <div className="flex justify-between text-lg font-bold text-gray-800">
                    <span>Tổng cộng:</span>
                    <span className="text-red-600">{formatPrice(cartData.tong_Tien)}</span>
                  </div>
                </div>
              </div>

              {paymentError && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {paymentError}
                </div>
              )}

              <button
                onClick={handleCheckout}
                disabled={isProcessingPayment || isProcessingCOD}
                className="w-full py-3 bg-red-600 text-white rounded-full font-semibold hover:bg-red-700 transition mb-3 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isProcessingPayment ? 'Đang chuyển hướng...' : 'Thanh toán VNPAY'}
              </button>

              <button
                onClick={handleCheckoutCOD}
                disabled={isProcessingPayment || isProcessingCOD}
                className="w-full py-3 bg-orange-500 text-white rounded-full font-semibold hover:bg-orange-600 transition mb-3 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isProcessingCOD ? 'Đang đặt hàng...' : 'Thanh toán COD'}
              </button>

              <Link
                href="/"
                className="block w-full py-3 border border-gray-300 text-gray-700 rounded-full font-semibold hover:bg-gray-50 transition text-center"
              >
                Tiếp tục mua sắm
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

