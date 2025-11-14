'use client';

import { useState } from 'react';

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  totalOrders: number;
  totalSpent: number;
  status: 'active' | 'locked';
  lastOrderDate: string;
}

export default function CustomersManagement() {
  const [customers, setCustomers] = useState<Customer[]>([
    {
      id: 1,
      name: 'Nguyễn Văn A',
      email: 'nva@gmail.com',
      phone: '0901234567',
      address: '123 Đường ABC, Quận 1, TP.HCM',
      totalOrders: 5,
      totalSpent: 4500000,
      status: 'active',
      lastOrderDate: '2024-03-15',
    },
    {
      id: 2,
      name: 'Trần Thị B',
      email: 'ttb@gmail.com',
      phone: '0907654321',
      address: '456 Đường XYZ, Quận 2, TP.HCM',
      totalOrders: 3,
      totalSpent: 1800000,
      status: 'active',
      lastOrderDate: '2024-03-10',
    },
    {
      id: 3,
      name: 'Lê Văn C',
      email: 'lvc@gmail.com',
      phone: '0912345678',
      address: '789 Đường DEF, Quận 3, TP.HCM',
      totalOrders: 8,
      totalSpent: 7200000,
      status: 'locked',
      lastOrderDate: '2024-02-20',
    },
  ]);

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const toggleStatus = (id: number) => {
    setCustomers(
      customers.map((c) =>
        c.id === id
          ? { ...c, status: c.status === 'active' ? 'locked' : 'active' }
          : c
      )
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const mockOrderHistory = [
    { id: '#ORD001', date: '2024-03-15', amount: 899000, status: 'Đã giao' },
    { id: '#ORD002', date: '2024-03-01', amount: 599000, status: 'Đã giao' },
    { id: '#ORD003', date: '2024-02-15', amount: 1299000, status: 'Đã giao' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Quản Lý Khách Hàng</h1>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Tên
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                SĐT
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Số Đơn
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Tổng Chi
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Trạng Thái
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Thao Tác
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {customers.map((customer) => (
              <tr key={customer.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {customer.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {customer.email}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {customer.phone}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {customer.totalOrders}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatCurrency(customer.totalSpent)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      customer.status === 'active'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {customer.status === 'active' ? 'Hoạt động' : 'Đã khóa'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                  <button
                    onClick={() => {
                      setSelectedCustomer(customer);
                      setShowHistory(true);
                    }}
                    className="text-blue-600 hover:text-blue-900"
                  >
                    Lịch Sử
                  </button>
                  <button
                    onClick={() => toggleStatus(customer.id)}
                    className={`${
                      customer.status === 'active'
                        ? 'text-orange-600 hover:text-orange-900'
                        : 'text-green-600 hover:text-green-900'
                    }`}
                  >
                    {customer.status === 'active' ? 'Khóa' : 'Mở'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order History Modal */}
      {showHistory && selectedCustomer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">
                Lịch Sử Đơn Hàng - {selectedCustomer.name}
              </h2>
              <button
                onClick={() => setShowHistory(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded">
                <p className="text-sm text-gray-600">
                  <strong>Tổng đơn hàng:</strong> {selectedCustomer.totalOrders}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Tổng chi tiêu:</strong> {formatCurrency(selectedCustomer.totalSpent)}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Đơn hàng cuối:</strong> {selectedCustomer.lastOrderDate}
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-3">Chi Tiết Đơn Hàng</h3>
                <div className="space-y-2">
                  {mockOrderHistory.map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded"
                    >
                      <div>
                        <p className="font-semibold">{order.id}</p>
                        <p className="text-sm text-gray-600">{order.date}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatCurrency(order.amount)}</p>
                        <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded">
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowHistory(false)}
              className="w-full mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

