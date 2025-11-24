'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface OrderDetail {
  ma_SanPham: string;
  ma_BienThe: number;
  so_Luong: number;
  donGia: number;
  ten_SanPham: string;
  hinh_Anh?: string;
  mau_Sac: string;
  kich_Thuoc: string;
}

interface Order {
  ma_DonHang: string;
  ngay_Dat: string;
  tong_Tien: number;
  trang_Thai: string;
  chiTiet: OrderDetail[];
}

const filters = ['Tất cả', 'Chờ xác nhận', 'Đang giao', 'Đã Nhận', 'Đã hủy'];

export default function StaffOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [customerId, setCustomerId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tất cả');
  const [confirmingOrderId, setConfirmingOrderId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const authUser = typeof window !== 'undefined' ? localStorage.getItem('authUser') : null;

    if (!authUser) {
      router.push('/login');
      return;
    }

    try {
      const parsed = JSON.parse(authUser);
      const id =
        parsed.maKhachHang ??
        parsed.ma_KhachHang ??
        parsed.khachHang?.maKhachHang ??
        parsed.khachHang?.ma_KhachHang ??
        parsed.maTaiKhoan ??
        parsed.ma_TaiKhoan ??
        null;

      if (!id) {
        throw new Error('Không tìm thấy mã khách hàng hoặc tài khoản.');
      }

      setCustomerId(id);
    } catch {
      router.push('/login');
    }
  }, [router]);

  useEffect(() => {
    if (!customerId) return;
    const controller = new AbortController();
    const fetchOrders = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(`https://localhost:7064/api/DonHang/tat-ca`, {
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok || data?.success === false) {
          throw new Error(data?.message || 'Không thể tải đơn hàng');
        }
        const normalized = (data?.data as Order[] | undefined)?.map((order) => ({
          ...order,
          chiTiet: order.chiTiet?.map((detail) => ({
            ...detail,
            hinh_Anh: detail.hinh_Anh ?? detail.hinh_Anh,
          })),
        }));
        setOrders(normalized ?? []);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError(err instanceof Error ? err.message : 'Đã xảy ra lỗi');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
    return () => controller.abort();
  }, [customerId]);

  const statusStats = useMemo(() => {
    const pending = orders.filter((order) => order.trang_Thai === 'Chờ xác nhận').length;
    const completed = orders.filter((order) => order.trang_Thai === 'Đã Nhận').length;
    return { pending, completed };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus = statusFilter === 'Tất cả' || order.trang_Thai === statusFilter;
      const matchesSearch =
        order.ma_DonHang.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.chiTiet?.some((item) =>
          item.ten_SanPham.toLowerCase().includes(searchQuery.toLowerCase())
        );
      return matchesStatus && matchesSearch;
    });
  }, [orders, statusFilter, searchQuery]);

  const handleConfirmOrder = async (orderId: string) => {
    setConfirmingOrderId(orderId);
    setFeedback(null);
    try {
      const encodedStatus = encodeURIComponent('Đã Nhận');
      const response = await fetch(
        `https://localhost:7064/api/DonHang/cap-nhat-trang-thai?maDonHang=${orderId}&trangThaiMoi=${encodedStatus}`,
        {
          method: 'PATCH',
        }
      );
      const data = await response.json();
      if (!response.ok || data?.success === false) {
        throw new Error(data?.message || 'Không thể cập nhật trạng thái đơn hàng');
      }
      setOrders((prev) =>
        prev.map((order) =>
          order.ma_DonHang === orderId ? { ...order, trang_Thai: 'Đã Nhận' } : order
        )
      );
      setFeedback({ type: 'success', message: data?.message || 'Đã xác nhận đơn hàng' });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Đã xảy ra lỗi khi xác nhận',
      });
    } finally {
      setConfirmingOrderId(null);
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-10 space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
              Staff portal
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">Quản lý đơn hàng</h1>
          </div>
          <Link
            href="/staff/dashboard"
            className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
          >
            ← Về Dashboard
          </Link>
        </header>

        <section className="rounded-3xl bg-white border border-slate-100 shadow-lg shadow-slate-200/60 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => (
                <button
                  key={filter}
                  onClick={() => setStatusFilter(filter)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    statusFilter === filter
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Tìm kiếm mã đơn hoặc sản phẩm…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full max-w-xs rounded-full border border-slate-200 px-4 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-4 text-sm font-semibold text-slate-600">
            <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1">
              <span className="text-slate-400">Chờ xác nhận:</span>
              <span className="text-slate-900">{statusStats.pending}</span>
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1">
              <span className="text-emerald-500">Đã nhận:</span>
              <span className="text-emerald-700">{statusStats.completed}</span>
            </span>
          </div>

          {feedback && (
            <div
              className={`rounded-2xl border px-4 py-3 text-sm ${
                feedback.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-rose-200 bg-rose-50 text-rose-600'
              }`}
            >
              {feedback.message}
            </div>
          )}

          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="h-32 rounded-2xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-600">
              {error}
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 px-6 py-10 text-center text-slate-500">
              Không có đơn hàng phù hợp với bộ lọc hiện tại.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div key={order.ma_DonHang} className="rounded-2xl border border-slate-100 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Mã đơn</p>
                      <p className="text-lg font-semibold text-slate-900">{order.ma_DonHang}</p>
                      <p className="text-xs text-slate-500">
                        Ngày đặt: {new Date(order.ngay_Dat).toLocaleString('vi-VN')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Tổng tiền</p>
                      <p className="text-xl font-semibold text-slate-900">
                        {order.tong_Tien.toLocaleString('vi-VN')}đ
                      </p>
                      <span className="text-xs font-semibold text-amber-600">{order.trang_Thai}</span>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    {order.chiTiet?.map((item, index) => {
                      const normalizedSrc = item.hinh_Anh
                        ? item.hinh_Anh.startsWith('http')
                          ? item.hinh_Anh
                          : `https://localhost:7064/${item.hinh_Anh.replace(/^\/+/, '')}`
                        : `https://placehold.co/200x200/EEE/31343C?text=${encodeURIComponent(item.ten_SanPham)}`;
                      return (
                        <div
                          key={`${order.ma_DonHang}-${index}`}
                          className="flex gap-4 rounded-2xl bg-slate-50 p-4"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={normalizedSrc}
                            alt={item.ten_SanPham}
                            className="h-16 w-16 rounded-xl object-cover"
                          />
                          <div>
                            <p className="font-semibold text-slate-900">{item.ten_SanPham}</p>
                            <p className="text-sm text-slate-500">
                              Màu: {item.mau_Sac} • Size: {item.kich_Thuoc}
                            </p>
                            <p className="text-sm text-slate-600">
                              x{item.so_Luong} • {item.donGia.toLocaleString('vi-VN')}đ
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
                    {order.trang_Thai === 'Đã Nhận' ? (
                      <span className="text-xs font-semibold text-emerald-600">Đơn đã hoàn tất</span>
                    ) : (
                      <button
                        onClick={() => handleConfirmOrder(order.ma_DonHang)}
                        disabled={confirmingOrderId === order.ma_DonHang}
                        className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-emerald-200 hover:text-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {confirmingOrderId === order.ma_DonHang ? 'Đang xác nhận...' : 'Nhận đơn hàng'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

