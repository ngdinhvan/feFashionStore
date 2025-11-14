'use client';

import { useState } from 'react';

export default function StatisticsPage() {
  const [period, setPeriod] = useState<'day' | 'month' | 'year'>('day');

  // Mock data
  const revenue = {
    day: 15500000,
    month: 465000000,
    year: 5580000000,
  };

  const orders = {
    day: 24,
    month: 720,
    year: 8640,
  };

  const topProducts = [
    { name: 'Áo Sơ Mi Nam', sold: 45, revenue: 13500000, image: '👔' },
    { name: 'Quần Jeans', sold: 38, revenue: 22800000, image: '👖' },
    { name: 'Áo Thun Nữ', sold: 32, revenue: 6400000, image: '👗' },
    { name: 'Áo Khoác', sold: 28, revenue: 12600000, image: '🧥' },
    { name: 'Đầm Maxi', sold: 25, revenue: 12500000, image: '👚' },
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Thống Kê</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => setPeriod('day')}
            className={`px-4 py-2 rounded ${
              period === 'day'
                ? 'bg-red-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Ngày
          </button>
          <button
            onClick={() => setPeriod('month')}
            className={`px-4 py-2 rounded ${
              period === 'month'
                ? 'bg-red-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Tháng
          </button>
          <button
            onClick={() => setPeriod('year')}
            className={`px-4 py-2 rounded ${
              period === 'year'
                ? 'bg-red-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Năm
          </button>
        </div>
      </div>

      {/* Revenue & Orders Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            Doanh Thu {period === 'day' ? 'Hôm Nay' : period === 'month' ? 'Tháng Này' : 'Năm Này'}
          </h3>
          <p className="text-3xl font-bold text-green-600">
            {formatCurrency(revenue[period])}
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Tăng 12% so với kỳ trước
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            Số Lượng Đơn Hàng {period === 'day' ? 'Hôm Nay' : period === 'month' ? 'Tháng Này' : 'Năm Này'}
          </h3>
          <p className="text-3xl font-bold text-blue-600">{orders[period]}</p>
          <p className="text-sm text-gray-500 mt-2">
            Tăng 8% so với kỳ trước
          </p>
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
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center space-x-4">
                <span className="text-4xl">{product.image}</span>
                <div>
                  <p className="font-semibold text-gray-800">{product.name}</p>
                  <p className="text-sm text-gray-600">Đã bán: {product.sold} sản phẩm</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-green-600">
                  {formatCurrency(product.revenue)}
                </p>
                <p className="text-sm text-gray-500">Doanh thu</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chart Placeholder */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Biểu Đồ Doanh Thu
        </h2>
        <div className="h-64 bg-gray-100 rounded flex items-center justify-center">
          <p className="text-gray-500">Biểu đồ doanh thu (có thể tích hợp Chart.js)</p>
        </div>
      </div>
    </div>
  );
}

