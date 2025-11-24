"use client";

import { useEffect, useState } from "react";

interface Role {
  ma_VaiTro: string;
  ten_VaiTro: string;
}

export default function RolesManagement() {
  const API_URL = "https://localhost:7064/api/VaiTro";

  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Role | null>(null);

  const [formData, setFormData] = useState({
    ma_VaiTro: "",
    ten_VaiTro: "",
  });

  const fetchRoles = async () => {
    const res = await fetch(API_URL);
    const data = await res.json();
    setRoles(data);
    setLoading(false);
  };

   useEffect(() => {
  const loadData = async () => {
    await fetchRoles();
  };
  loadData();
}, []);


  const handleSave = async () => {
    const method = editing ? "PUT" : "POST";
    const url = editing ? `${API_URL}/${editing.ma_VaiTro}` : API_URL;

    const body = {
      ma_VaiTro: formData.ma_VaiTro,
      ten_VaiTro: formData.ten_VaiTro,
    };

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      setShowModal(false);
      fetchRoles();
    } else {
      alert("Thao tác thất bại!");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bạn chắc muốn xóa?")) return;

    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });

    if (res.ok) fetchRoles();
  };

  const handleAdd = () => {
    setEditing(null);
    setFormData({ ma_VaiTro: "", ten_VaiTro: "" });
    setShowModal(true);
  };

  const handleEdit = (role: Role) => {
    setEditing(role);
    setFormData({
      ma_VaiTro: role.ma_VaiTro,
      ten_VaiTro: role.ten_VaiTro,
    });
    setShowModal(true);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between">
        <h1 className="text-3xl font-bold text-black">Quản lý vai trò</h1>
        <button onClick={handleAdd} className="bg-red-600 text-white px-4 py-2 rounded-lg">
          + Thêm vai trò
        </button>
      </div>
      {loading ? (
        <p className="text-black">Đang tải...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {roles.map((role) => (
            <div key={role.ma_VaiTro} className="bg-white shadow rounded-lg p-6">
              <div className="flex justify-between">
                <h3 className="text-xl font-semibold text-black ">{role.ten_VaiTro}</h3>
                <div className="space-x-3">
                  <button onClick={() => handleEdit(role)} className="text-blue-600">
                    Sửa
                  </button>
                  <button onClick={() => handleDelete(role.ma_VaiTro)} className="text-red-600">
                    Xóa
                  </button>
                </div>
              </div>

              <p className="text-black mt-2">Mã vai trò: {role.ma_VaiTro}</p>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4 text-black ">
              {editing ? "Sửa Vai Trò" : "Thêm Vai Trò"}
            </h2>

            <input
              type="text"
              placeholder="Mã vai trò"
              value={formData.ma_VaiTro}
              disabled={!!editing}
              onChange={(e) => setFormData({ ...formData, ma_VaiTro: e.target.value })}
              className="w-full border px-3 py-2 mb-3 rounded"
            />

            <input
              type="text"
              placeholder="Tên vai trò"
              value={formData.ten_VaiTro}
              onChange={(e) => setFormData({ ...formData, ten_VaiTro: e.target.value })}
              className="w-full border px-3 py-2 mb-3 rounded"
            />

            <button
              onClick={handleSave}
              className="w-full bg-red-600 text-white py-2 rounded mb-2"
            >
              Lưu
            </button>

            <button onClick={() => setShowModal(false)} className="w-full bg-gray-200 py-2 rounded text-black ">
              Hủy
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
