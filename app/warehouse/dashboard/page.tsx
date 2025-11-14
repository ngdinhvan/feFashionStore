'use client';

import Link from 'next/link';

export default function WarehouseDashboard() {
  const todayStats = [
    { name: 'Đơn Cần Xử Lý', value: 8, icon: '📦', color: 'bg-blue-500' },
    { name: 'Đã Đóng Gói', value: 12, icon: '✓', color: 'bg-green-500' },
    { name: 'Sản Phẩm', value: 156, icon: '👕', color: 'bg-purple-500' },
  ];

  const pendingOrders = [
    { id: '#ORD001', customer: 'Nguyễn Văn A', amount: 1197000, status: 'Đã xác nhận' },
    { id: '#ORD002', customer: 'Trần Thị B', amount: 597000, status: 'Đã xác nhận' },
    { id: '#ORD003', customer: 'Lê Văn C', amount: 899000, status: 'Đã xác nhận' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Dashboard Kho</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {todayStats.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-lg shadow p-6 flex items-center justify-between"
          >
            <div>
              <p className="text-gray-600 text-sm mb-1">{stat.name}</p>
              <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
            </div>
            <div className={`${stat.color} p-4 rounded-full text-white text-3xl`}>
              {stat.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Thao Tác Nhanh</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            href="/warehouse/orders"
            className="p-6 border-2 border-gray-200 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors text-center"
          >
            <div className="text-4xl mb-3">📦</div>
            <div className="font-semibold text-gray-800 text-lg">Xử Lý Đơn Hàng</div>
            <div className="text-sm text-gray-600 mt-2">Đóng gói đơn hàng đã xác nhận</div>
          </Link>

          <Link
            href="/warehouse/products"
            className="p-6 border-2 border-gray-200 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors text-center"
          >
            <div className="text-4xl mb-3">📋</div>
            <div className="font-semibold text-gray-800 text-lg">Quản Lý Sản Phẩm</div>
            <div className="text-sm text-gray-600 mt-2">Nhập hàng và quản lý tồn kho</div>
          </Link>
        </div>
      </div>

      {/* Pending Orders */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Đơn Hàng Cần Xử Lý</h2>
          <Link
            href="/warehouse/orders"
            className="text-purple-600 hover:underline text-sm"
          >
            Xem tất cả →
          </Link>
        </div>
        <div className="space-y-4">
          {pendingOrders.map((order) => (
            <div
              key={order.id}
              className="flex items-center justify-between p-4 bg-blue-50 rounded-lg"
            >
              <div>
                <p className="font-semibold text-gray-800">{order.id}</p>
                <p className="text-sm text-gray-600">{order.customer}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-800">
                  {order.amount.toLocaleString('vi-VN')}đ
                </p>
                <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">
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

