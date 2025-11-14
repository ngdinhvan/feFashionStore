'use client';

import { useState } from 'react';

interface Role {
  id: number;
  name: string;
  description: string;
  permissions: string[];
}

export default function RolesManagement() {
  const [roles, setRoles] = useState<Role[]>([
    {
      id: 1,
      name: 'Nhân viên bán',
      description: 'Nhân viên bán hàng tại cửa hàng',
      permissions: [
        'Xem danh sách đơn hàng',
        'Xem chi tiết đơn hàng',
        'Cập nhật trạng thái đơn hàng',
        'Tra cứu khách hàng',
        'Xem lịch sử mua của khách',
      ],
    },
    {
      id: 2,
      name: 'Shipper',
      description: 'Nhân viên giao hàng',
      permissions: [
        'Xem đơn hàng đã đóng gói',
        'Nhận đơn hàng',
        'Cập nhật trạng thái giao hàng',
        'Hoàn thành đơn hàng',
      ],
    },
  ]);

  const allPermissions = [
    'Xem danh sách đơn hàng',
    'Xem chi tiết đơn hàng',
    'Cập nhật trạng thái đơn hàng',
    'Xử lý đổi/trả/hủy đơn',
    'Tra cứu khách hàng',
    'Xem lịch sử mua của khách',
    'Xem đơn hàng đã đóng gói',
    'Nhận đơn hàng',
    'Cập nhật trạng thái giao hàng',
    'Hoàn thành đơn hàng',
    'Quản lý sản phẩm',
    'Quản lý danh mục',
    'Quản lý nhân viên',
    'Quản lý voucher',
    'Xem thống kê',
  ];

  const [showModal, setShowModal] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: [] as string[],
  });

  const handleAdd = () => {
    setEditingRole(null);
    setFormData({
      name: '',
      description: '',
      permissions: [],
    });
    setShowModal(true);
  };

  const handleEdit = (role: Role) => {
    setEditingRole(role);
    setFormData({
      name: role.name,
      description: role.description,
      permissions: [...role.permissions],
    });
    setShowModal(true);
  };

  const handleSave = () => {
    if (editingRole) {
      setRoles(
        roles.map((r) =>
          r.id === editingRole.id
            ? { ...r, ...formData }
            : r
        )
      );
    } else {
      const newRole: Role = {
        id: Math.max(...roles.map((r) => r.id)) + 1,
        ...formData,
      };
      setRoles([...roles, newRole]);
    }
    setShowModal(false);
  };

  const handleDelete = (id: number) => {
    if (confirm('Bạn có chắc muốn xóa vai trò này?')) {
      setRoles(roles.filter((r) => r.id !== id));
    }
  };

  const togglePermission = (permission: string) => {
    setFormData({
      ...formData,
      permissions: formData.permissions.includes(permission)
        ? formData.permissions.filter((p) => p !== permission)
        : [...formData.permissions, permission],
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Quản Lý Vai Trò</h1>
        <button
          onClick={handleAdd}
          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
        >
          + Thêm Vai Trò
        </button>
      </div>

      {/* Roles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {roles.map((role) => (
          <div key={role.id} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-gray-800">{role.name}</h3>
              <div className="space-x-2">
                <button
                  onClick={() => handleEdit(role)}
                  className="text-blue-600 hover:text-blue-900 text-sm"
                >
                  Sửa
                </button>
                <button
                  onClick={() => handleDelete(role.id)}
                  className="text-red-600 hover:text-red-900 text-sm"
                >
                  Xóa
                </button>
              </div>
            </div>
            <p className="text-gray-600 mb-4">{role.description}</p>
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Quyền Hạn:</h4>
              <ul className="space-y-1">
                {role.permissions.map((permission, index) => (
                  <li key={index} className="text-sm text-gray-600 flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    {permission}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">
              {editingRole ? 'Sửa Vai Trò' : 'Thêm Vai Trò'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên Vai Trò
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mô Tả
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quyền Hạn
                </label>
                <div className="border border-gray-300 rounded p-4 max-h-64 overflow-y-auto">
                  {allPermissions.map((permission) => (
                    <label
                      key={permission}
                      className="flex items-center space-x-2 p-2 hover:bg-gray-50 rounded cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={formData.permissions.includes(permission)}
                        onChange={() => togglePermission(permission)}
                        className="rounded border-gray-300 text-red-600 focus:ring-red-500"
                      />
                      <span className="text-sm text-gray-700">{permission}</span>
                    </label>
                  ))}
                </div>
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

