'use client';

import Link from 'next/link';

export default function ShipperDashboard() {
  const todayStats = [
    { name: 'Đơn Đã Nhận', value: 8, icon: '📦', color: 'bg-blue-500' },
    { name: 'Đang Giao', value: 5, icon: '🚚', color: 'bg-orange-500' },
    { name: 'Đã Giao', value: 3, icon: '✓', color: 'bg-green-500' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Dashboard Shipper</h1>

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
            href="/shipper/orders"
            className="p-6 border-2 border-gray-200 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors text-center"
          >
            <div className="text-4xl mb-3">📦</div>
            <div className="font-semibold text-gray-800 text-lg">Xem Đơn Hàng</div>
            <div className="text-sm text-gray-600 mt-2">Đơn đã đóng gói cần giao</div>
          </Link>

          <div className="p-6 border-2 border-gray-200 rounded-lg bg-gray-50 text-center">
            <div className="text-4xl mb-3">📍</div>
            <div className="font-semibold text-gray-800 text-lg">Bản Đồ</div>
            <div className="text-sm text-gray-600 mt-2">Xem tuyến đường giao hàng</div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Hoạt Động Gần Đây</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
            <div>
              <p className="font-semibold text-gray-800">#ORD003</p>
              <p className="text-sm text-gray-600">Đã giao thành công - 123 Đường ABC</p>
            </div>
            <span className="text-green-600 font-semibold">✓</span>
          </div>
          <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
            <div>
              <p className="font-semibold text-gray-800">#ORD004</p>
              <p className="text-sm text-gray-600">Đang giao - 456 Đường XYZ</p>
            </div>
            <span className="text-orange-600 font-semibold">🚚</span>
          </div>
          <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
            <div>
              <p className="font-semibold text-gray-800">#ORD005</p>
              <p className="text-sm text-gray-600">Đã nhận đơn - 789 Đường DEF</p>
            </div>
            <span className="text-blue-600 font-semibold">📦</span>
          </div>
        </div>
      </div>
    </div>
  );
}

