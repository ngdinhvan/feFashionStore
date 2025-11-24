"use client";

import { useEffect, useState } from "react";

interface Customer {
  maKhachHang: number;
  hoTen: string;
  soDienThoai: string;
  diaChi: string;
  hinhAnh: string | null;
  taiKhoan: {
    maTaiKhoan: number;
    tenDangNhap: string;
    email: string;
    vaiTro: string;
  } | null;
}

interface Order {
  ma_DonHang: string;
  ma_KhachHang: number;
  ngay_Dat: string;
  tong_Tien: number;
  trang_Thai: string;
  ma_PhuongThuc: number;
  ma_Voucher: string | null;
}

export default function CustomersManagement() {
  const API_CUSTOMER = "https://localhost:7064/api/KhachHang";
  const API_ORDER = "https://localhost:7064/api/DonHang/khach-hang";

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [orderHistory, setOrderHistory] = useState<Order[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [formData, setFormData] = useState({
    hoTen: "",
    soDienThoai: "",
    diaChi: "",
    maTaiKhoan: "",
  });

  const [lockedIds, setLockedIds] = useState<number[]>([]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);

  const fetchCustomers = async () => {
    setLoading(true);
    const res = await fetch(API_CUSTOMER);
    const data = await res.json();
    setCustomers(data);
    setLoading(false);
  };

  useEffect(() => {
  const loadData = async () => {
    await fetchCustomers();
  };
  loadData();
}, []);

  const fetchOrderHistory = async (maKH: number) => {
    const res = await fetch(`${API_ORDER}/${maKH}`);
    const data = await res.json();
    setOrderHistory(Array.isArray(data) ? data : []);
    setShowHistory(true);
  };

  const handleOpenAdd = () => {
    setEditing(null);
    setFormData({
      hoTen: "",
      soDienThoai: "",
      diaChi: "",
      maTaiKhoan: "",
    });
    setShowModal(true);
  };

  const handleOpenEdit = (kh: Customer) => {
    setEditing(kh);
    setFormData({
      hoTen: kh.hoTen || "",
      soDienThoai: kh.soDienThoai || "",
      diaChi: kh.diaChi || "",
      maTaiKhoan: kh.taiKhoan?.maTaiKhoan?.toString() || "",
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formData.hoTen || !formData.soDienThoai || !formData.diaChi) {
      alert("Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ.");
      return;
    }

    if (!editing && !formData.maTaiKhoan) {
      alert("Thêm khách hàng mới cần nhập mã tài khoản liên kết.");
      return;
    }

    try {
      if (editing) {
        const res = await fetch(`${API_CUSTOMER}/${editing.maKhachHang}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ho_Ten: formData.hoTen,
            so_Dien_Thoai: formData.soDienThoai,
            dia_Chi: formData.diaChi,
          }),
        });

        if (!res.ok) {
          alert("Cập nhật khách hàng thất bại!");
          return;
        }
      } else {
        const res = await fetch(API_CUSTOMER, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ho_Ten: formData.hoTen,
            so_Dien_Thoai: formData.soDienThoai,
            dia_Chi: formData.diaChi,
            ma_TaiKhoan: Number(formData.maTaiKhoan),
          }),
        });

        if (!res.ok) {
          const msg = await res.text();
          alert("Thêm khách hàng thất bại!\n" + msg);
          return;
        }
      }

      setShowModal(false);
      fetchCustomers();
    } catch (err) {
      alert("Có lỗi khi gọi API khách hàng.");
    }
  };

  const handleDelete = async (maKH: number) => {
    if (!confirm("Bạn chắc chắn muốn xóa khách hàng này?")) return;

    const res = await fetch(`${API_CUSTOMER}/${maKH}`, {
      method: "DELETE",
    });

    if (res.ok) {
      fetchCustomers();
    } else {
      alert("Xóa khách hàng thất bại!");
    }
  };

  const toggleLock = (maKH: number) => {
    setLockedIds((prev) =>
      prev.includes(maKH) ? prev.filter((id) => id !== maKH) : [...prev, maKH]
    );
  };

  const isLocked = (maKH: number) => lockedIds.includes(maKH);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-black">Quản Lý Khách Hàng</h1>
        <button
          onClick={handleOpenAdd}
          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
        >
          + Thêm Khách Hàng
        </button>
      </div>

      {loading ? (
        <p className="text-black">Đang tải...</p>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-6 py-3 text-left font-bold text-black">
                  Tên KH
                </th>
                <th className="px-6 py-3 text-left font-bold text-black">
                  Email
                </th>
                <th className="px-6 py-3 text-left font-bold text-black">
                  SĐT
                </th>
                <th className="px-6 py-3 text-left font-bold text-black">
                  Địa Chỉ
                </th>
                <th className="px-6 py-3 text-left font-bold text-black">
                  Vai Trò
                </th>
                <th className="px-6 py-3 text-left font-bold text-black">
                  Trạng Thái
                </th>
                <th className="px-6 py-3 text-right font-bold text-black">
                  Thao Tác
                </th>
              </tr>
            </thead>

            <tbody className="bg-white divide-y divide-gray-200">
              {customers.map((kh) => (
                <tr key={kh.maKhachHang}>
                  <td className="px-6 py-4 text-black">{kh.hoTen}</td>
                  <td className="px-6 py-4 text-black">
                    {kh.taiKhoan?.email ?? "Không có"}
                  </td>
                  <td className="px-6 py-4 text-black">{kh.soDienThoai}</td>
                  <td className="px-6 py-4 text-black">{kh.diaChi}</td>
                  <td className="px-6 py-4 text-black">
                    {kh.taiKhoan?.vaiTro ?? "Khách hàng"}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        isLocked(kh.maKhachHang)
                          ? "bg-red-100 text-red-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {isLocked(kh.maKhachHang) ? "Đã khóa" : "Hoạt động"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-3">
                    <button
                      onClick={() => {
                        setSelectedCustomer(kh);
                        fetchOrderHistory(kh.maKhachHang);
                      }}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      Lịch sử
                    </button>
                    <button
                      onClick={() => handleOpenEdit(kh)}
                      className="text-green-600 hover:text-green-900"
                    >
                      Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(kh.maKhachHang)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Xóa
                    </button>
                    <button
                      onClick={() => toggleLock(kh.maKhachHang)}
                      className="text-orange-600 hover:text-orange-900"
                    >
                      {isLocked(kh.maKhachHang) ? "Mở khóa" : "Khóa"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Thêm / Sửa */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h2 className="text-xl font-bold text-black mb-4">
              {editing ? "Sửa Khách Hàng" : "Thêm Khách Hàng"}
            </h2>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-black mb-1">
                  Họ tên
                </label>
                <input
                  type="text"
                  value={formData.hoTen}
                  onChange={(e) =>
                    setFormData({ ...formData, hoTen: e.target.value })
                  }
                  className="w-full border px-3 py-2 rounded"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-1">
                  Số điện thoại
                </label>
                <input
                  type="text"
                  value={formData.soDienThoai}
                  onChange={(e) =>
                    setFormData({ ...formData, soDienThoai: e.target.value })
                  }
                  className="w-full border px-3 py-2 rounded"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-1">
                  Địa chỉ
                </label>
                <input
                  type="text"
                  value={formData.diaChi}
                  onChange={(e) =>
                    setFormData({ ...formData, diaChi: e.target.value })
                  }
                  className="w-full border px-3 py-2 rounded"
                />
              </div>

              {!editing && (
                <div>
                  <label className="block text-sm font-medium text-black mb-1">
                    Mã tài khoản liên kết
                  </label>
                  <input
                    type="number"
                    value={formData.maTaiKhoan}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        maTaiKhoan: e.target.value,
                      })
                    }
                    className="w-full border px-3 py-2 rounded"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    (Nhập Ma_TaiKhoan đã tồn tại trong bảng Tài Khoản)
                  </p>
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleSave}
                className="flex-1 bg-red-600 text-white py-2 rounded hover:bg-red-700"
              >
                Lưu
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 bg-gray-200 text-black py-2 rounded"
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal lịch sử đơn hàng */}
      {showHistory && selectedCustomer && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-black">
                Lịch sử đơn hàng – {selectedCustomer.hoTen}
              </h2>
              <button
                onClick={() => setShowHistory(false)}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                ✕
              </button>
            </div>

            <div className="bg-gray-100 p-4 rounded mb-4">
              <p className="text-black">
                <strong>Email:</strong> {selectedCustomer.taiKhoan?.email}
              </p>
              <p className="text-black">
                <strong>SĐT:</strong> {selectedCustomer.soDienThoai}
              </p>
              <p className="text-black">
                <strong>Địa chỉ:</strong> {selectedCustomer.diaChi}
              </p>
            </div>

            <h3 className="font-semibold text-black mb-2">
              Danh sách đơn hàng
            </h3>

            {orderHistory.length === 0 ? (
              <p className="text-black">Khách hàng chưa có đơn hàng nào.</p>
            ) : (
              <div className="space-y-3">
                {Array.isArray(orderHistory) ? (
                  orderHistory.map((dh) => (
                    <div
                      key={dh.ma_DonHang}
                      className="flex justify-between items-center bg-gray-50 p-3 rounded"
                    >
                      <div>
                        <p className="font-bold text-black">{dh.ma_DonHang}</p>
                        <p className="text-gray-600">
                          {new Date(dh.ngay_Dat).toLocaleDateString("vi-VN")}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-black">{formatCurrency(dh.tong_Tien)}</p>
                        <span className="px-2 py-1 text-xs rounded bg-blue-100 text-blue-700">
                          {dh.trang_Thai}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-black">Không có dữ liệu đơn hàng hợp lệ.</p>
                )}
              </div>
            )}

            <button
              onClick={() => setShowHistory(false)}
              className="w-full mt-4 bg-red-600 text-white py-2 rounded hover:bg-red-700"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
