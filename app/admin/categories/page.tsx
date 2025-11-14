'use client';

import { useState } from 'react';

interface Category {
  id: number;
  name: string;
  slug: string;
  parentId: number | null;
  description: string;
  productCount: number;
}

export default function CategoriesManagement() {
  const [categories, setCategories] = useState<Category[]>([
    {
      id: 1,
      name: 'Áo Nam',
      slug: 'ao-nam',
      parentId: null,
      description: 'Các sản phẩm áo dành cho nam',
      productCount: 25,
    },
    {
      id: 2,
      name: 'Áo Nữ',
      slug: 'ao-nu',
      parentId: null,
      description: 'Các sản phẩm áo dành cho nữ',
      productCount: 30,
    },
    {
      id: 3,
      name: 'Áo Sơ Mi',
      slug: 'ao-so-mi',
      parentId: 1,
      description: 'Áo sơ mi nam',
      productCount: 12,
    },
    {
      id: 4,
      name: 'Áo Polo',
      slug: 'ao-polo',
      parentId: 1,
      description: 'Áo polo nam',
      productCount: 8,
    },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    parentId: null as number | null,
    description: '',
  });

  const parentCategories = categories.filter((c) => c.parentId === null);

  const handleAdd = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      slug: '',
      parentId: null,
      description: '',
    });
    setShowModal(true);
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      slug: category.slug,
      parentId: category.parentId,
      description: category.description,
    });
    setShowModal(true);
  };

  const handleSave = () => {
    if (editingCategory) {
      setCategories(
        categories.map((c) =>
          c.id === editingCategory.id ? { ...c, ...formData } : c
        )
      );
    } else {
      const newCategory: Category = {
        id: Math.max(...categories.map((c) => c.id)) + 1,
        ...formData,
        productCount: 0,
      };
      setCategories([...categories, newCategory]);
    }
    setShowModal(false);
  };

  const handleDelete = (id: number) => {
    // Check if category has children
    const hasChildren = categories.some((c) => c.parentId === id);
    if (hasChildren) {
      alert('Không thể xóa danh mục có danh mục con!');
      return;
    }
    if (confirm('Bạn có chắc muốn xóa danh mục này?')) {
      setCategories(categories.filter((c) => c.id !== id));
    }
  };

  const getChildren = (parentId: number) => {
    return categories.filter((c) => c.parentId === parentId);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Quản Lý Danh Mục Sản Phẩm</h1>
        <button
          onClick={handleAdd}
          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
        >
          + Thêm Danh Mục
        </button>
      </div>

      {/* Categories Tree */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="space-y-4">
          {categories
            .filter((c) => c.parentId === null)
            .map((category) => {
              const children = getChildren(category.id);
              return (
                <div key={category.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800 text-lg">
                        {category.name}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {category.description}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Slug: {category.slug} | Sản phẩm: {category.productCount}
                      </p>
                    </div>
                    <div className="space-x-2">
                      <button
                        onClick={() => handleEdit(category)}
                        className="text-blue-600 hover:text-blue-900 text-sm"
                      >
                        Sửa
                      </button>
                      <button
                        onClick={() => handleDelete(category.id)}
                        className="text-red-600 hover:text-red-900 text-sm"
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                  {children.length > 0 && (
                    <div className="mt-4 ml-8 space-y-2">
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        Danh mục con:
                      </p>
                      {children.map((child) => (
                        <div
                          key={child.id}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded"
                        >
                          <div>
                            <p className="font-medium text-gray-800">{child.name}</p>
                            <p className="text-xs text-gray-600 mt-1">
                              {child.description} | Sản phẩm: {child.productCount}
                            </p>
                          </div>
                          <div className="space-x-2">
                            <button
                              onClick={() => handleEdit(child)}
                              className="text-blue-600 hover:text-blue-900 text-sm"
                            >
                              Sửa
                            </button>
                            <button
                              onClick={() => handleDelete(child.id)}
                              className="text-red-600 hover:text-red-900 text-sm"
                            >
                              Xóa
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">
              {editingCategory ? 'Sửa Danh Mục' : 'Thêm Danh Mục'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên Danh Mục
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      name: e.target.value,
                      slug: e.target.value.toLowerCase().replace(/\s+/g, '-'),
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Slug
                </label>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData({ ...formData, slug: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Danh Mục Cha
                </label>
                <select
                  value={formData.parentId || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      parentId: e.target.value ? parseInt(e.target.value) : null,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="">-- Không có (Danh mục gốc) --</option>
                  {parentCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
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

