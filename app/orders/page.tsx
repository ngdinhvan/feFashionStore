'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface OrderItem {
  ma_SanPham: string;
  ma_BienThe: number;
  so_Luong: number;
  donGia: number;
  ten_SanPham: string;
  hinhAnh: string;
  mau_Sac: string;
  kich_Thuoc: string;
}

interface Order {
  ma_DonHang: string;
  ngay_Dat: string;
  tong_Tien: number;
  trang_Thai: string;
  chiTiet: OrderItem[];
}

export default function OrdersPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getCustomerId = () => {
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

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat('vi-VN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  };

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
    if (!token) {
      router.push('/login');
      return;
    }
    setIsAuthenticated(true);

    const customerId = getCustomerId();
    if (!customerId) {
      setError('Không tìm thấy thông tin khách hàng.');
      setIsLoading(false);
      return;
    }

    const fetchOrders = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`https://localhost:7064/api/DonHang/khach-hang/${customerId}`);
        const data = await response.json();

        if (!response.ok || data?.success === false) {
          throw new Error(data?.message || 'Không thể tải danh sách đơn hàng');
        }

        setOrders(data?.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Đã xảy ra lỗi khi tải đơn hàng');
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, [router]);

  const groupedOrders = useMemo(() => {
    return orders.sort((a, b) => new Date(b.ngay_Dat).getTime() - new Date(a.ngay_Dat).getTime());
  }, [orders]);

  if (!isAuthenticated) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin h-12 w-12 border-4 border-gray-200 border-t-red-500 rounded-full mx-auto" />
          <p className="text-gray-500">Đang tải đơn hàng...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white border border-gray-200 rounded-lg p-8 text-center space-y-4 max-w-md w-full">
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => window.location.reload()}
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

  if (groupedOrders.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-lg p-10 text-center space-y-6 max-w-xl w-full">
          <div className="text-6xl">📦</div>
          <h1 className="text-2xl font-bold text-gray-900">Bạn chưa có đơn hàng nào</h1>
          <p className="text-gray-600">
            Khi bạn mua sắm tại YODY, trạng thái đơn hàng sẽ hiển thị tại đây để dễ dàng theo dõi.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-6 py-3 bg-red-600 text-white rounded-full font-semibold hover:bg-red-700 transition"
          >
            Bắt đầu mua sắm
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-red-600">
            YODY
          </Link>
          <Link href="/cart" className="text-gray-600 hover:text-red-600">
            Xem giỏ hàng
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-wide text-gray-500">Đơn hàng của bạn</p>
            <h1 className="text-3xl font-bold text-gray-900">Lịch sử mua sắm</h1>
          </div>
          <Link
            href="/"
            className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 font-medium hover:bg-gray-50 transition"
          >
            Tiếp tục mua sắm
          </Link>
        </div>

        <div className="space-y-4">
          {groupedOrders.map((order) => (
            <div key={order.ma_DonHang} className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm text-gray-500">Mã đơn hàng</p>
                  <p className="text-lg font-semibold text-gray-900">{order.ma_DonHang}</p>
                  <p className="text-sm text-gray-500">{formatDate(order.ngay_Dat)}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      order.trang_Thai === 'Chờ xác nhận'
                        ? 'bg-yellow-50 text-yellow-700'
                        : order.trang_Thai === 'Đã giao'
                        ? 'bg-green-50 text-green-700'
                        : 'bg-blue-50 text-blue-700'
                    }`}
                  >
                    {order.trang_Thai}
                  </span>
                  <span className="text-xl font-bold text-red-600">
                    {formatPrice(order.tong_Tien)}
                  </span>
                </div>
              </div>

              <div className="divide-y divide-gray-100 border border-gray-100 rounded-2xl">
                {order.chiTiet.map((item) => (
                  <div
                    key={`${order.ma_DonHang}-${item.ma_BienThe}`}
                    className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4"
                  >
                    <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                      <Image
                        src={item.hinhAnh}
                        alt={item.ten_SanPham}
                        fill
                        className="object-cover"
                        sizes="96px"
                      />
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="font-semibold text-gray-900">{item.ten_SanPham}</p>
                      <div className="flex flex-wrap gap-3 text-sm text-gray-500">
                        <span>Màu: {item.mau_Sac}</span>
                        <span>Size: {item.kich_Thuoc}</span>
                        <span>Số lượng: {item.so_Luong}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Đơn giá</p>
                      <p className="font-semibold text-gray-800">{formatPrice(item.donGia)}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        Thành tiền: {formatPrice(item.donGia * item.so_Luong)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


