'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

interface OrderDetail {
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
  chiTiet: OrderDetail[];
}


const fallbackTickets = [
  { id: 'TK-8812', topic: 'Đổi size áo sơ mi', priority: 'High', channel: 'Zalo', eta: '2h' },
  { id: 'TK-8804', topic: 'Giao nhầm màu quần jean', priority: 'Medium', channel: 'Hotline', eta: '4h' },
  { id: 'TK-8798', topic: 'Hủy đơn trước khi giao', priority: 'Low', channel: 'Email', eta: '6h' },
];

const fallbackTasks = [
  { title: 'Gọi xác nhận đơn flash sale', time: '09:30', assignee: 'Bạn' },
  { title: 'Chuẩn bị báo cáo NPS tuần', time: '11:00', assignee: 'Team CSKH' },
  { title: 'Training quy trình đổi trả', time: '15:30', assignee: 'Bạn' },
];

export default function StaffDashboardPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [customerId, setCustomerId] = useState<number | null>(null);
  const [confirmingOrderId, setConfirmingOrderId] = useState<string | null>(null);
  const [confirmFeedback, setConfirmFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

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
      setIsLoadingOrders(true);
      setOrderError(null);
      try {
        const response = await fetch(`https://localhost:7064/api/DonHang/tat-ca`, {
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok || data?.success === false) {
          throw new Error(data?.message || 'Không thể tải đơn hàng');
        }
        setOrders(data?.data ?? []);
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          setOrderError(error instanceof Error ? error.message : 'Đã xảy ra lỗi');
        }
      } finally {
        setIsLoadingOrders(false);
      }
    };

    fetchOrders();
    return () => controller.abort();
  }, [customerId]);

  const handleConfirmOrder = async (orderId: string) => {
    setConfirmingOrderId(orderId);
    setConfirmFeedback(null);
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
      setConfirmFeedback({ type: 'success', message: data?.message || 'Đã xác nhận đơn hàng' });
    } catch (error) {
      setConfirmFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Đã xảy ra lỗi khi xác nhận',
      });
    } finally {
      setConfirmingOrderId(null);
      setTimeout(() => setConfirmFeedback(null), 4000);
    }
  };

  const summaryCards = useMemo(() => {
    const totalOrders = orders.length;
    const pendingOrders = orders.filter((order) => order.trang_Thai === 'Chờ xác nhận').length;
    const completedOrders = orders.filter((order) => order.trang_Thai === 'Đã Nhận').length;
    const totalRevenue = orders.reduce((sum, order) => sum + (order.tong_Tien ?? 0), 0);

    return [
      { label: 'Đơn chờ xác nhận', value: pendingOrders, trend: `${pendingOrders} đơn chờ`, icon: '🧾', color: 'from-pink-500 to-rose-500' },
      { label: 'Đơn đã nhận', value: completedOrders, trend: 'Hoàn tất', icon: '✅', color: 'from-emerald-500 to-teal-500' },
      { label: 'Tổng đơn', value: totalOrders, trend: '24h qua', icon: '📦', color: 'from-sky-500 to-cyan-500' },
      { label: 'Doanh thu phụ trách', value: `${(totalRevenue / 1_000_000).toFixed(1)}Mđ`, trend: '+12% tuần này', icon: '💰', color: 'from-amber-500 to-orange-500' },
    ];
  }, [orders]);

  const prioritizedOrders = useMemo(() => {
    const priorityOrder: Record<string, number> = {
      'Chờ xác nhận': 0,
      'Đang giao': 1,
      'Đã Nhận': 2,
    };

    return [...orders].sort((a, b) => {
      const priorityA = priorityOrder[a.trang_Thai] ?? 99;
      const priorityB = priorityOrder[b.trang_Thai] ?? 99;
      if (priorityA !== priorityB) {
        return priorityA - priorityB;
      }
      return new Date(b.ngay_Dat).getTime() - new Date(a.ngay_Dat).getTime();
    });
  }, [orders]);
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-10 space-y-8">
        <header>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">Staff portal</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Tổng quan chăm sóc khách hàng</h1>
          <p className="mt-2 text-sm text-slate-500">Cập nhật mọi việc cần làm trong ngày, mức độ ưu tiên và hiệu suất cá nhân.</p>
        </header>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl bg-white p-5 shadow-lg shadow-slate-200/60 border border-slate-100 flex items-center gap-4"
            >
              <div className={`h-12 w-12 rounded-2xl bg-linear-to-br ${card.color} text-white flex items-center justify-center text-2xl`}>
                {card.icon}
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{card.label}</p>
                <p className="text-2xl font-semibold text-slate-900">{card.value}</p>
                <p className="text-xs text-emerald-600 mt-1">{card.trend}</p>
              </div>
            </div>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-3xl bg-white border border-slate-100 shadow-lg shadow-slate-200/60 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Đơn mới nhất</h2>
                  <p className="text-sm text-slate-500">Ưu tiên xử lý trong hôm nay</p>
                </div>
                <Link href="/staff/orders" className="text-sm font-semibold text-indigo-600 hover:text-indigo-500">
                  Xem tất cả →
                </Link>
              </div>
              <div className="space-y-4">
                {confirmFeedback && (
                  <div
                    className={`rounded-2xl border px-4 py-3 text-sm ${
                      confirmFeedback.type === 'success'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-rose-200 bg-rose-50 text-rose-600'
                    }`}
                  >
                    {confirmFeedback.message}
                  </div>
                )}
                {isLoadingOrders ? (
                  <div className="grid gap-3">
                    {Array.from({ length: 3 }).map((_, index) => (
                      <div key={index} className="h-20 rounded-2xl bg-slate-100 animate-pulse" />
                    ))}
                  </div>
                ) : orderError ? (
                  <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                    {orderError}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">
                    Không có đơn hàng nào cần xử lý.
                  </div>
                ) : (
                  prioritizedOrders.slice(0, 3).map((order) => (
                    <div
                      key={order.ma_DonHang}
                      className="rounded-2xl border border-slate-100 px-4 py-3 flex flex-wrap items-center gap-4 justify-between"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{order.ma_DonHang}</p>
                        <p className="text-sm text-slate-500">
                          {order.chiTiet?.[0]?.ten_SanPham} • {order.chiTiet?.[0]?.so_Luong} sản phẩm
                        </p>
                        <span className="mt-1 inline-flex text-xs font-semibold px-3 py-1 rounded-full bg-rose-50 text-rose-600">
                          {new Date(order.ngay_Dat).toLocaleDateString('vi-VN')}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-slate-900">{order.tong_Tien.toLocaleString('vi-VN')}đ</p>
                        <p className="text-xs text-amber-600">{order.trang_Thai}</p>
                      </div>
                      {order.trang_Thai === 'Đã Nhận' ? (
                        <span className="text-xs font-semibold text-emerald-600">Đã xác nhận</span>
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
                  ))
                )}
              </div>
            </div>

            <div className="rounded-3xl bg-white border border-slate-100 shadow-lg shadow-slate-200/60 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Ticket đang mở</h2>
                  <p className="text-sm text-slate-500">Theo dõi SLA trong ca trực</p>
                </div>
                <Link href="/staff/customers" className="text-sm font-semibold text-indigo-600 hover:text-indigo-500">
                  Bảng ticket →
                </Link>
              </div>
              <div className="space-y-3">
                {fallbackTickets.map((ticket) => (
                  <div key={ticket.id} className="rounded-2xl bg-slate-50 px-4 py-3 flex flex-wrap items-center gap-4 justify-between">
                    <div>
                      <p className="font-semibold text-slate-900">{ticket.id}</p>
                      <p className="text-sm text-slate-500">{ticket.topic}</p>
                    </div>
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full ${
                        ticket.priority === 'High'
                          ? 'bg-rose-100 text-rose-600'
                          : ticket.priority === 'Medium'
                          ? 'bg-amber-100 text-amber-600'
                          : 'bg-emerald-100 text-emerald-600'
                      }`}
                    >
                      {ticket.priority} priority
                    </span>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-900">{ticket.channel}</p>
                      <p className="text-xs text-slate-500">SL A: {ticket.eta}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl bg-white border border-slate-100 shadow-lg shadow-slate-200/60 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-900">Lịch làm việc</h2>
                <button className="text-sm text-indigo-600 hover:underline">Thêm</button>
              </div>
              <div className="space-y-4">
                {fallbackTasks.map((task) => (
                  <div key={task.title} className="flex items-start gap-3">
                    <div className="rounded-2xl bg-slate-900 text-white text-xs font-semibold px-3 py-2">{task.time}</div>
                    <div>
                      <p className="font-semibold text-slate-900">{task.title}</p>
                      <p className="text-sm text-slate-500">{task.assignee}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-slate-900 text-white p-6 space-y-4 shadow-xl shadow-slate-900/30">
              <p className="text-sm uppercase tracking-[0.4em] text-white/60">KPI tuần</p>
              <p className="text-4xl font-semibold">86%</p>
              <p className="text-sm text-white/70">Chỉ số hài lòng khách hàng (CSAT) đang vượt mục tiêu 80%. Giữ vững phản hồi dưới 3h.</p>
              <div className="rounded-2xl bg-white/10 p-4 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span>CSAT</span>
                  <span>86%</span>
                </div>
                <div className="h-2 rounded-full bg-white/20">
                  <div className="h-full w-[86%] rounded-full bg-linear-to-r from-emerald-400 to-teal-400" />
                </div>
                <div className="flex items-center justify-between">
                  <span>First response</span>
                  <span>45 phút</span>
                </div>
                <div className="h-2 rounded-full bg-white/20">
                  <div className="h-full w-[70%] rounded-full bg-linear-to-r from-sky-400 to-blue-500" />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

