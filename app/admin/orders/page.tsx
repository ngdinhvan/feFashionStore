'use client';

import { useState } from 'react';

interface Order {
  id: string;
  customer: string;
  phone: string;
  address: string;
  items: { name: string; quantity: number; price: number }[];
  total: number;
  status: 'Chờ xử lý' | 'Đã xác nhận' | 'Đã đóng gói' | 'Shipper đã nhận' | 'Đang giao' | 'Đã giao' | 'Đã hủy';
  createdAt: string;
  shipperName?: string;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([
    {
      id: '#ORD001',
      customer: 'Nguyễn Văn A',
      phone: '0901234567',
      address: '123 Đường ABC, Quận 1, TP.HCM',
      items: [
        { name: 'Áo Sơ Mi Nam', quantity: 2, price: 299000 },
        { name: 'Quần Jeans', quantity: 1, price: 599000 },
      ],
      total: 1197000,
      status: 'Đã đóng gói',
      createdAt: '2024-03-15 10:30',
    },
    {
      id: '#ORD002',
      customer: 'Trần Thị B',
      phone: '0907654321',
      address: '456 Đường XYZ, Quận 2, TP.HCM',
      items: [{ name: 'Áo Thun Nữ', quantity: 3, price: 199000 }],
      total: 597000,
      status: 'Shipper đã nhận',
      shipperName: 'Trần Thị B',
      createdAt: '2024-03-15 09:15',
    },
    {
      id: '#ORD003',
      customer: 'Lê Văn C',
      phone: '0912345678',
      address: '789 Đường DEF, Quận 3, TP.HCM',
      items: [{ name: 'Áo Khoác', quantity: 1, price: 899000 }],
      total: 899000,
      status: 'Đang giao',
      shipperName: 'Trần Thị B',
      createdAt: '2024-03-14 16:20',
    },
  ]);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const handleStatusUpdate = (orderId: string, newStatus: Order['status']) => {
    setOrders(
      orders.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'Chờ xử lý':
        return 'bg-yellow-100 text-yellow-800';
      case 'Đã xác nhận':
        return 'bg-blue-100 text-blue-800';
      case 'Đã đóng gói':
        return 'bg-purple-100 text-purple-800';
      case 'Shipper đã nhận':
        return 'bg-orange-100 text-orange-800';
      case 'Đang giao':
        return 'bg-indigo-100 text-indigo-800';
      case 'Đã giao':
        return 'bg-green-100 text-green-800';
      case 'Đã hủy':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredOrders =
    filterStatus === 'all'
      ? orders
      : orders.filter((o) => o.status === filterStatus);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Quản Lý Đơn Hàng</h1>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="Chờ xử lý">Chờ xử lý</option>
          <option value="Đã xác nhận">Đã xác nhận</option>
          <option value="Đã đóng gói">Đã đóng gói</option>
          <option value="Shipper đã nhận">Shipper đã nhận</option>
          <option value="Đang giao">Đang giao</option>
          <option value="Đã giao">Đã giao</option>
          <option value="Đã hủy">Đã hủy</option>
        </select>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Mã Đơn
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Khách Hàng
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Tổng Tiền
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Trạng Thái
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Shipper
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Thời Gian
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                Thao Tác
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredOrders.map((order) => (
              <tr key={order.id}>
                <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                  {order.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{order.customer}</p>
                    <p className="text-xs text-gray-500">{order.phone}</p>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatCurrency(order.total)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {order.shipperName || '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {order.createdAt}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                  <button
                    onClick={() => {
                      setSelectedOrder(order);
                      setShowDetail(true);
                    }}
                    className="text-blue-600 hover:text-blue-900"
                  >
                    Chi Tiết
                  </button>
                  <select
                    value={order.status}
                    onChange={(e) =>
                      handleStatusUpdate(order.id, e.target.value as Order['status'])
                    }
                    className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    <option value="Chờ xử lý">Chờ xử lý</option>
                    <option value="Đã xác nhận">Đã xác nhận</option>
                    <option value="Đã đóng gói">Đã đóng gói</option>
                    <option value="Shipper đã nhận">Shipper đã nhận</option>
                    <option value="Đang giao">Đang giao</option>
                    <option value="Đã giao">Đã giao</option>
                    <option value="Đã hủy">Đã hủy</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Detail Modal */}
      {showDetail && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Chi Tiết Đơn Hàng {selectedOrder.id}</h2>
              <button
                onClick={() => setShowDetail(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-700">Khách Hàng</p>
                  <p className="text-gray-900">{selectedOrder.customer}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">SĐT</p>
                  <p className="text-gray-900">{selectedOrder.phone}</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-700">Địa Chỉ</p>
                <p className="text-gray-900">{selectedOrder.address}</p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Sản Phẩm</p>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="min-w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                          Tên SP
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                          SL
                        </th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">
                          Giá
                        </th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">
                          Thành Tiền
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {selectedOrder.items.map((item, index) => (
                        <tr key={index}>
                          <td className="px-4 py-2 text-sm text-gray-900">{item.name}</td>
                          <td className="px-4 py-2 text-sm text-gray-900">{item.quantity}</td>
                          <td className="px-4 py-2 text-sm text-gray-900 text-right">
                            {formatCurrency(item.price)}
                          </td>
                          <td className="px-4 py-2 text-sm text-gray-900 text-right">
                            {formatCurrency(item.price * item.quantity)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr>
                        <td
                          colSpan={3}
                          className="px-4 py-2 text-sm font-medium text-gray-900 text-right"
                        >
                          Tổng Tiền:
                        </td>
                        <td className="px-4 py-2 text-sm font-bold text-red-600 text-right">
                          {formatCurrency(selectedOrder.total)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-700">Trạng Thái</p>
                <span
                  className={`inline-block px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(
                    selectedOrder.status
                  )}`}
                >
                  {selectedOrder.status}
                </span>
                {selectedOrder.shipperName && (
                  <p className="text-sm text-gray-600 mt-2">
                    Shipper: {selectedOrder.shipperName}
                  </p>
                )}
              </div>
            </div>

            <button
              onClick={() => setShowDetail(false)}
              className="w-full mt-6 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

