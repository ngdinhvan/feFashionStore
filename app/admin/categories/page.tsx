'use client';

import { useEffect, useState } from "react";

interface ApiCategory {
  ma_DanhMuc: string;
  ten_DanhMuc: string;
  ma_DanhMucCha: string | null;
  ten_DanhMucCha: string | null;
  trang_Thai: boolean;
}

interface CategoryGroup {
  parent: ApiCategory;
  children: ApiCategory[];
}

export default function CategoriesAdminPage() {
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [groups, setGroups] = useState<CategoryGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<ApiCategory | null>(null);

  const [formData, setFormData] = useState({
    ma_DanhMuc: "",
    ten_DanhMuc: "",
    ma_DanhMucCha: null as string | null,
    trang_Thai: true,
  });

  const handleToggle = async (ma: string) => {
    const res = await fetch(`https://localhost:7064/api/DanhMuc/toggle/${ma}`, {
      method: "PUT",
    });

    if (res.ok) {
      fetchCategories();
    } else alert("Không thể thay đổi trạng thái");
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("https://localhost:7064/api/DanhMuc");
      const data = await res.json();
      const list = data.data || data;

      setCategories(list);
      groupData(list);
    } catch (err) {
      console.error("Lỗi:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const groupData = (list: ApiCategory[]) => {
    const parents = list.filter((c) => !c.ma_DanhMucCha);

    const grouped = parents.map((p) => ({
      parent: p,
      children: list.filter((c) => c.ma_DanhMucCha === p.ma_DanhMuc),
    }));

    setGroups(grouped);
  };

  const handleAdd = () => {
    setEditing(null);
    setFormData({
      ma_DanhMuc: "",
      ten_DanhMuc: "",
      ma_DanhMucCha: null,
      trang_Thai: true,
    });
    setShowModal(true);
  };

  const handleEdit = (cat: ApiCategory) => {
    setEditing(cat);
    setFormData({
      ma_DanhMuc: cat.ma_DanhMuc,
      ten_DanhMuc: cat.ten_DanhMuc,
      ma_DanhMucCha: cat.ma_DanhMucCha,
      trang_Thai: cat.trang_Thai,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    const method = editing ? "PUT" : "POST";
    const url = editing
      ? `https://localhost:7064/api/DanhMuc/${editing.ma_DanhMuc}`
      : "https://localhost:7064/api/DanhMuc";

    const payload = {
      Ma_DanhMuc: formData.ma_DanhMuc,
      Ten_DanhMuc: formData.ten_DanhMuc,
      Ma_DanhMucCha: formData.ma_DanhMucCha,
      Trang_Thai: formData.trang_Thai,
    };

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setShowModal(false);
      fetchCategories();
    } else alert("Thất bại!");
  };

  const handleDelete = async (ma: string) => {
    if (!confirm("Bạn chắc muốn xóa?")) return;

    const res = await fetch(`https://localhost:7064/api/DanhMuc/${ma}`, {
      method: "DELETE",
    });

    if (res.ok) fetchCategories();
    else alert("Không thể xóa danh mục");
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between">
        <h1 className="text-3xl font-bold text-black">Quản lý danh mục</h1>
        <button onClick={handleAdd} className="bg-red-600 text-white px-4 py-2 rounded-lg">
          + Thêm danh mục
        </button>
      </div>

      {isLoading ? (
        <p className="text-black">Đang tải...</p>
      ) : (
        <div className="space-y-4">
          {groups.map((grp) => (
            <div key={grp.parent.ma_DanhMuc} className="border p-4 rounded-lg bg-white shadow">

              {/* --- Parent --- */}
              <div className="flex justify-between items-center mb-2">
                <div>
                  <h2 className="font-bold text-lg text-black">{grp.parent.ten_DanhMuc}</h2>
                  <p className="text-sm text-black">
                    Mã: {grp.parent.ma_DanhMuc} • Trạng thái:{" "}
                    {grp.parent.trang_Thai ? "✔️ Hiện" : "❌ Ẩn"}
                  </p>
                </div>

                <div className="space-x-2">
                  <button onClick={() => handleEdit(grp.parent)} className="text-blue-600">
                    Sửa
                  </button>

                  <button
                    onClick={() => handleToggle(grp.parent.ma_DanhMuc)}
                    className={grp.parent.trang_Thai ? "text-yellow-600" : "text-green-600"}
                  >
                    {grp.parent.trang_Thai ? "Ẩn" : "Hiện"}
                  </button>

                  <button
                    onClick={() => handleDelete(grp.parent.ma_DanhMuc)}
                    className="text-red-600"
                  >
                    Xóa
                  </button>
                </div>
              </div>

              {/* --- Children --- */}
              {grp.children.length > 0 && (
                <div className="ml-6 mt-3 space-y-2 border-l pl-4">
                  <p className="font-medium text-black">Danh mục con:</p>

                  {grp.children.map((child) => (
                    <div key={child.ma_DanhMuc} className="flex justify-between bg-gray-50 p-3 rounded">
                      <div>
                        <p className="font-medium text-black">{child.ten_DanhMuc}</p>
                        <p className="text-xs text-black">
                          Mã: {child.ma_DanhMuc} • Trạng thái:{" "}
                          {child.trang_Thai ? "✔️ Hiện" : "❌ Ẩn"}
                        </p>
                      </div>

                      <div className="space-x-2">
                        <button onClick={() => handleEdit(child)} className="text-blue-600">
                          Sửa
                        </button>

                        <button
                          onClick={() => handleToggle(child.ma_DanhMuc)}
                          className={child.trang_Thai ? "text-yellow-600" : "text-green-600"}
                        >
                          {child.trang_Thai ? "Ẩn" : "Hiện"}
                        </button>

                        <button
                          onClick={() => handleDelete(child.ma_DanhMuc)}
                          className="text-red-600"
                        >
                          Xóa
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* MODAL */}
{showModal && (
  <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
    <div className="bg-white p-6 w-full max-w-md rounded-lg shadow-lg">

      <h2 className="text-xl font-bold mb-4 text-black">
        {editing ? "Sửa danh mục" : "Thêm danh mục"}
      </h2>

      <div className="space-y-4">

        <input
          type="text"
          placeholder="Mã danh mục"
          value={formData.ma_DanhMuc}
          onChange={(e) => setFormData({ ...formData, ma_DanhMuc: e.target.value })}
          className="w-full border px-3 py-2 rounded text-black placeholder:text-gray-700"
          disabled={!!editing}
        />

        <input
          type="text"
          placeholder="Tên danh mục"
          value={formData.ten_DanhMuc}
          onChange={(e) => setFormData({ ...formData, ten_DanhMuc: e.target.value })}
          className="w-full border px-3 py-2 rounded text-black placeholder:text-gray-700"
        />

        {/* Danh mục cha */}
        <select
          value={formData.ma_DanhMucCha ?? ""}
          onChange={(e) =>
            setFormData({ ...formData, ma_DanhMucCha: e.target.value || null })
          }
          className="w-full border px-3 py-2 rounded text-black"
        >
          <option value="" className="text-black">
            -- Không có danh mục --
          </option>

          {categories
            .filter((c) => c.ma_DanhMucCha === null)
            .map((c) => (
              <option key={c.ma_DanhMuc} value={c.ma_DanhMuc} className="text-black">
                {c.ten_DanhMuc}
              </option>
            ))}
        </select>
        <button
          onClick={handleSave}
          className="w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700"
        >
          Lưu
        </button>

        <button
          onClick={() => setShowModal(false)}
          className="w-full py-2 rounded-lg bg-gray-200 text-black"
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
