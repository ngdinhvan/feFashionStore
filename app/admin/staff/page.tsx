"use client";

import { useEffect, useState } from "react";

interface Staff {
  ma_NhanVien: number;
  hoTen: string;
  soDienThoai: string;
  diaChi: string;
  hinh_Anh: string | null;
  taiKhoan: {
    ma_TaiKhoan: number;
    tenDangNhap: string;
    email: string;
    vaiTro: string;
  } | null;
}

export default function StaffManagement() {
  const API_URL = "https://localhost:7064/api/NhanVien";

  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);

  const [formData, setFormData] = useState({
    hoTen: "",
    soDienThoai: "",
    diaChi: "",
    ma_TaiKhoan: 0,
  });
  const fetchStaff = async () => {
    const res = await fetch(API_URL);
    const data = await res.json();
    setStaffList(data);
    setLoading(false);
  };

 useEffect(() => {
  const loadData = async () => {
    await fetchStaff();
  };
  loadData();
}, []);


  const handleSave = async () => {
    const method = editingStaff ? "PUT" : "POST";
    const url = editingStaff
      ? `${API_URL}/${editingStaff.ma_NhanVien}`
      : API_URL;

    const body = {
      Ho_Ten: formData.hoTen,
      So_Dien_Thoai: formData.soDienThoai,
      Dia_Chi: formData.diaChi,
      Ma_TaiKhoan: formData.ma_TaiKhoan,
    };

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      setShowModal(false);
      fetchStaff();
    } else {
      alert("Thao tác thất bại!");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bạn có chắc muốn xóa nhân viên này?")) return;

    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (res.ok) fetchStaff();
  };

  const handleAdd = () => {
    setEditingStaff(null);
    setFormData({
      hoTen: "",
      soDienThoai: "",
      diaChi: "",
      ma_TaiKhoan: 0,
    });
    setShowModal(true);
  };
  const handleEdit = (staff: Staff) => {
    setEditingStaff(staff);
    setFormData({
      hoTen: staff.hoTen,
      soDienThoai: staff.soDienThoai,
      diaChi: staff.diaChi,
      ma_TaiKhoan: staff.taiKhoan?.ma_TaiKhoan ?? 0,
    });
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-black">Quản lý nhân viên</h1>
        <button
          onClick={handleAdd}
          className="bg-red-600 text-white px-4 py-2 rounded"
        >
          + Thêm nhân viên
        </button>
      </div>

      {loading ? (
  <p className="text-black">Đang tải...</p>
) : (
  <div className="bg-white shadow rounded-lg overflow-hidden">
    <table className="min-w-full divide-y divide-gray-300 text-black">
      <thead className="bg-gray-100">
        <tr className="text-black">
          <th className="px-6 py-3 text-left font-semibold text-black">Họ tên</th>
          <th className="px-6 py-3 text-left font-semibold text-black">Tài khoản</th>
          <th className="px-6 py-3 text-left font-semibold text-black">Email</th>
          <th className="px-6 py-3 text-left font-semibold text-black">Vai trò</th>
          <th className="px-6 py-3 text-right font-semibold text-black">Thao tác</th>
        </tr>
      </thead>

      <tbody className="bg-white divide-y divide-gray-200 text-black">
        {staffList.map((s) => (
          <tr key={s.ma_NhanVien} className="text-black">
            <td className="px-6 py-3 text-black">{s.hoTen}</td>
            <td className="px-6 py-3 text-black">{s.taiKhoan?.tenDangNhap}</td>
            <td className="px-6 py-3 text-black">{s.taiKhoan?.email}</td>
            <td className="px-6 py-3 text-black">{s.taiKhoan?.vaiTro}</td>

            <td className="px-6 py-3 text-right space-x-3">
              <button
                onClick={() => handleEdit(s)}
                className="text-blue-700 font-medium"
              >
                Sửa
              </button>

              <button
                onClick={() => handleDelete(s.ma_NhanVien)}
                className="text-red-700 font-medium"
              >
                Xóa
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)}

      {/* MODAL */}
      {showModal && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-lg">
      <h2 className="text-xl font-bold mb-4 text-black">
        {editingStaff ? "Sửa nhân viên" : "Thêm nhân viên"}
      </h2>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-black mb-1">
            Họ tên
          </label>
          <input
            type="text"
            value={formData.hoTen}
            placeholder="Nhập họ tên"
            onChange={(e) => setFormData({ ...formData, hoTen: e.target.value })}
            className="w-full px-3 py-2 border border-gray-400 rounded text-black placeholder-gray-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-black mb-1">
            Số điện thoại
          </label>
          <input
            type="text"
            value={formData.soDienThoai}
            placeholder="Nhập số điện thoại"
            onChange={(e) =>
              setFormData({ ...formData, soDienThoai: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-400 rounded text-black placeholder-gray-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-black mb-1">
            Địa chỉ
          </label>
          <input
            type="text"
            value={formData.diaChi}
            placeholder="Nhập địa chỉ"
            onChange={(e) =>
              setFormData({ ...formData, diaChi: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-400 rounded text-black placeholder-gray-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-black mb-1">
            Mã tài khoản (Ma_TaiKhoan)
          </label>
          <input
            type="number"
            value={formData.ma_TaiKhoan}
            placeholder="Nhập mã tài khoản"
            onChange={(e) =>
              setFormData({
                ...formData,
                ma_TaiKhoan: Number(e.target.value),
              })
            }
            className="w-full px-3 py-2 border border-gray-400 rounded text-black placeholder-gray-500"
          />
        </div>
      </div>

      <button
        onClick={handleSave}
        className="w-full bg-red-600 text-white py-2 rounded mt-4 font-semibold"
      >
        Lưu
      </button>

      <button
        onClick={() => setShowModal(false)}
        className="w-full bg-gray-300 text-black py-2 rounded mt-2 font-semibold"
      >
        Hủy
      </button>
    </div>
  </div>
)}
    </div>
  );
}
