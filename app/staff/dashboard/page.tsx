'use client';

import Link from 'next/link';

export default function StaffDashboard() {
  const todayOrders = [
    { id: '#ORD001', customer: 'Nguyễn Văn A', amount: 899000, status: 'Chờ xử lý' },
    { id: '#ORD002', customer: 'Trần Thị B', amount: 599000, status: 'Đã đóng gói' },
    { id: '#ORD003', customer: 'Lê Văn C', amount: 1299000, status: 'Shipper đã nhận' },
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Dashboard Nhân Viên Bán Hàng</h1>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Đơn Hàng Hôm Nay</p>
              <p className="text-2xl font-bold text-gray-800">12</p>
            </div>
            <div className="bg-blue-500 p-4 rounded-full text-white text-3xl">
              📦
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Đã Đóng Gói</p>
              <p className="text-2xl font-bold text-gray-800">8</p>
            </div>
            <div className="bg-green-500 p-4 rounded-full text-white text-3xl">
              ✓
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Đang Giao Hàng</p>
              <p className="text-2xl font-bold text-gray-800">4</p>
            </div>
            <div className="bg-orange-500 p-4 rounded-full text-white text-3xl">
              🚚
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Tổng Khách Hàng</p>
              <p className="text-2xl font-bold text-gray-800">156</p>
            </div>
            <div className="bg-purple-500 p-4 rounded-full text-white text-3xl">
              👥
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Thao Tác Nhanh</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/staff/orders"
            className="p-4 border-2 border-gray-200 rounded-lg hover:border-red-500 hover:bg-red-50 transition-colors"
          >
            <div className="text-3xl mb-2">📦</div>
            <div className="font-semibold text-gray-800">Xem Đơn Hàng</div>
            <div className="text-sm text-gray-600 mt-1">Quản lý đơn hàng</div>
          </Link>

          <Link
            href="/staff/customers"
            className="p-4 border-2 border-gray-200 rounded-lg hover:border-red-500 hover:bg-red-50 transition-colors"
          >
            <div className="text-3xl mb-2">👥</div>
            <div className="font-semibold text-gray-800">Tra Cứu Khách Hàng</div>
            <div className="text-sm text-gray-600 mt-1">Tìm kiếm khách hàng</div>
          </Link>

          <div className="p-4 border-2 border-gray-200 rounded-lg bg-gray-50">
            <div className="text-3xl mb-2">📊</div>
            <div className="font-semibold text-gray-800">Thống Kê</div>
            <div className="text-sm text-gray-600 mt-1">Xem báo cáo</div>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Đơn Hàng Gần Đây</h2>
          <Link
            href="/staff/orders"
            className="text-red-600 hover:underline text-sm"
          >
            Xem tất cả →
          </Link>
        </div>
        <div className="space-y-4">
          {todayOrders.map((order) => (
            <div
              key={order.id}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
            >
              <div>
                <p className="font-semibold text-gray-800">{order.id}</p>
                <p className="text-sm text-gray-600">{order.customer}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-800">
                  {formatCurrency(order.amount)}
                </p>
                <span
                  className={`text-xs px-2 py-1 rounded ${
                    order.status === 'Chờ xử lý'
                      ? 'bg-yellow-100 text-yellow-800'
                      : order.status === 'Đã đóng gói'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-green-100 text-green-800'
                  }`}
                >
                  {order.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

