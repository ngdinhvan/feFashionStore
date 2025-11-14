'use client';

import { useState } from 'react';

interface Voucher {
  id: number;
  code: string;
  name: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrderValue?: number;
  maxDiscount?: number;
  startDate: string;
  endDate: string;
  usageLimit?: number;
  usedCount: number;
  status: 'active' | 'inactive' | 'expired';
}

export default function VouchersManagement() {
  const [vouchers, setVouchers] = useState<Voucher[]>([
    {
      id: 1,
      code: 'SALE50',
      name: 'Giảm 50%',
      type: 'percentage',
      value: 50,
      minOrderValue: 500000,
      maxDiscount: 200000,
      startDate: '2024-03-01',
      endDate: '2024-03-31',
      usageLimit: 100,
      usedCount: 45,
      status: 'active',
    },
    {
      id: 2,
      code: 'FREESHIP',
      name: 'Miễn phí ship',
      type: 'fixed',
      value: 30000,
      minOrderValue: 200000,
      startDate: '2024-03-01',
      endDate: '2024-12-31',
      usageLimit: undefined,
      usedCount: 123,
      status: 'active',
    },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState<Voucher | null>(null);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    type: 'percentage' as 'percentage' | 'fixed',
    value: '',
    minOrderValue: '',
    maxDiscount: '',
    startDate: '',
    endDate: '',
    usageLimit: '',
    status: 'active' as 'active' | 'inactive',
  });

  const handleAdd = () => {
    setEditingVoucher(null);
    setFormData({
      code: '',
      name: '',
      type: 'percentage',
      value: '',
      minOrderValue: '',
      maxDiscount: '',
      startDate: '',
      endDate: '',
      usageLimit: '',
      status: 'active',
    });
    setShowModal(true);
  };

  const handleEdit = (voucher: Voucher) => {
    setEditingVoucher(voucher);
    setFormData({
      code: voucher.code,
      name: voucher.name,
      type: voucher.type,
      value: voucher.value.toString(),
      minOrderValue: voucher.minOrderValue?.toString() || '',
      maxDiscount: voucher.maxDiscount?.toString() || '',
      startDate: voucher.startDate,
      endDate: voucher.endDate,
      usageLimit: voucher.usageLimit?.toString() || '',
      status: voucher.status === 'expired' ? 'inactive' : voucher.status,
    });
    setShowModal(true);
  };

  const handleSave = () => {
    const now = new Date().toISOString().split('T')[0];
    let status: 'active' | 'inactive' | 'expired' = formData.status as 'active' | 'inactive';
    
    // Check if expired
    if (new Date(formData.endDate) < new Date(now)) {
      status = 'expired';
    }

    const newVoucher: Voucher = {
      id: editingVoucher
        ? editingVoucher.id
        : Math.max(...vouchers.map((v) => v.id)) + 1,
      code: formData.code.toUpperCase(),
      name: formData.name,
      type: formData.type,
      value: parseInt(formData.value),
      minOrderValue: formData.minOrderValue ? parseInt(formData.minOrderValue) : undefined,
      maxDiscount: formData.maxDiscount ? parseInt(formData.maxDiscount) : undefined,
      startDate: formData.startDate,
      endDate: formData.endDate,
      usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : undefined,
      usedCount: editingVoucher ? editingVoucher.usedCount : 0,
      status,
    };

    if (editingVoucher) {
      setVouchers(vouchers.map((v) => (v.id === editingVoucher.id ? newVoucher : v)));
    } else {
      setVouchers([...vouchers, newVoucher]);
    }
    setShowModal(false);
  };

  const handleDelete = (id: number) => {
    if (confirm('Bạn có chắc muốn xóa voucher này?')) {
      setVouchers(vouchers.filter((v) => v.id !== id));
    }
  };

  const getStatusColor = (status: Voucher['status']) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-gray-100 text-gray-800';
      case 'expired':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Quản Lý Voucher</h1>
        <button
          onClick={handleAdd}
          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
        >
          + Tạo Voucher
        </button>
      </div>

      {/* Vouchers List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {vouchers.map((voucher) => (
          <div key={voucher.id} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-800">{voucher.code}</h3>
                <p className="text-gray-600">{voucher.name}</p>
              </div>
              <span
                className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                  voucher.status
                )}`}
              >
                {voucher.status === 'active'
                  ? 'Hoạt động'
                  : voucher.status === 'expired'
                  ? 'Hết hạn'
                  : 'Tạm dừng'}
              </span>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Loại:</span>
                <span className="font-medium">
                  {voucher.type === 'percentage'
                    ? `Giảm ${voucher.value}%`
                    : `Giảm ${formatCurrency(voucher.value)}`}
                </span>
              </div>
              {voucher.minOrderValue && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Đơn tối thiểu:</span>
                  <span className="font-medium">{formatCurrency(voucher.minOrderValue)}</span>
                </div>
              )}
              {voucher.maxDiscount && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Giảm tối đa:</span>
                  <span className="font-medium">{formatCurrency(voucher.maxDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Thời gian:</span>
                <span className="font-medium">
                  {voucher.startDate} - {voucher.endDate}
                </span>
              </div>
              {voucher.usageLimit && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Đã sử dụng:</span>
                  <span className="font-medium">
                    {voucher.usedCount} / {voucher.usageLimit}
                  </span>
                </div>
              )}
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => handleEdit(voucher)}
                className="flex-1 bg-blue-600 text-white px-3 py-2 rounded text-sm hover:bg-blue-700"
              >
                Sửa
              </button>
              <button
                onClick={() => handleDelete(voucher.id)}
                className="flex-1 bg-red-600 text-white px-3 py-2 rounded text-sm hover:bg-red-700"
              >
                Xóa
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">
              {editingVoucher ? 'Sửa Voucher' : 'Tạo Voucher'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mã Voucher
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) =>
                    setFormData({ ...formData, code: e.target.value.toUpperCase() })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                  placeholder="VD: SALE50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên Voucher
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Loại Giảm Giá
                </label>
                <select
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      type: e.target.value as 'percentage' | 'fixed',
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="percentage">Phần trăm (%)</option>
                  <option value="fixed">Số tiền cố định</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Giá Trị Giảm{' '}
                  {formData.type === 'percentage' ? '(%)' : '(VNĐ)'}
                </label>
                <input
                  type="number"
                  value={formData.value}
                  onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              {formData.type === 'percentage' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Giảm Tối Đa (VNĐ)
                  </label>
                  <input
                    type="number"
                    value={formData.maxDiscount}
                    onChange={(e) =>
                      setFormData({ ...formData, maxDiscount: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Đơn Hàng Tối Thiểu (VNĐ)
                </label>
                <input
                  type="number"
                  value={formData.minOrderValue}
                  onChange={(e) =>
                    setFormData({ ...formData, minOrderValue: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày Bắt Đầu
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) =>
                      setFormData({ ...formData, startDate: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày Kết Thúc
                  </label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) =>
                      setFormData({ ...formData, endDate: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Giới Hạn Sử Dụng (để trống = không giới hạn)
                </label>
                <input
                  type="number"
                  value={formData.usageLimit}
                  onChange={(e) =>
                    setFormData({ ...formData, usageLimit: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                  placeholder="VD: 100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Trạng Thái
                </label>
                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="active">Hoạt động</option>
                  <option value="inactive">Tạm dừng</option>
                </select>
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={handleSave}
                className="flex-1 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                Lưu
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

