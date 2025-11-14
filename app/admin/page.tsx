'use client';

import Link from 'next/link';

export default function AdminDashboard() {
  const stats = [
    { name: 'Tổng Đơn Hàng Hôm Nay', value: '24', icon: '📦', color: 'bg-blue-500' },
    { name: 'Doanh Thu Hôm Nay', value: '15.5M', icon: '💰', color: 'bg-green-500' },
    { name: 'Sản Phẩm', value: '156', icon: '👕', color: 'bg-purple-500' },
    { name: 'Khách Hàng', value: '1,234', icon: '👥', color: 'bg-orange-500' },
  ];

  const recentOrders = [
    { id: '#ORD001', customer: 'Nguyễn Văn A', amount: 899000, status: 'Đã giao' },
    { id: '#ORD002', customer: 'Trần Thị B', amount: 599000, status: 'Đang giao' },
    { id: '#ORD003', customer: 'Lê Văn C', amount: 1299000, status: 'Chờ xử lý' },
    { id: '#ORD004', customer: 'Phạm Thị D', amount: 449000, status: 'Đã giao' },
  ];

  const topProducts = [
    { name: 'Áo Sơ Mi Nam', sold: 45, revenue: 13.5 },
    { name: 'Quần Jeans', sold: 38, revenue: 22.8 },
    { name: 'Áo Thun Nữ', sold: 32, revenue: 6.4 },
    { name: 'Áo Khoác', sold: 28, revenue: 12.6 },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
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

      {/* Recent Orders & Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-800">Đơn Hàng Gần Đây</h2>
            <Link
              href="/admin/orders"
              className="text-red-600 hover:underline text-sm"
            >
              Xem tất cả →
            </Link>
          </div>
          <div className="space-y-4">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded"
              >
                <div>
                  <p className="font-semibold text-gray-800">{order.id}</p>
                  <p className="text-sm text-gray-600">{order.customer}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-800">
                    {order.amount.toLocaleString('vi-VN')}đ
                  </p>
                  <span
                    className={`text-xs px-2 py-1 rounded ${
                      order.status === 'Đã giao'
                        ? 'bg-green-100 text-green-800'
                        : order.status === 'Đang giao'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Sản Phẩm Bán Chạy
          </h2>
          <div className="space-y-4">
            {topProducts.map((product, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 rounded"
              >
                <div>
                  <p className="font-semibold text-gray-800">{product.name}</p>
                  <p className="text-sm text-gray-600">Đã bán: {product.sold}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-green-600">
                    {product.revenue}M đ
                  </p>
                  <p className="text-xs text-gray-500">Doanh thu</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

