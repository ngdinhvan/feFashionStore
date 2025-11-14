'use client';

import { useState } from 'react';
import Image from 'next/image';

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  stock: number;
  colors: string[];
  sizes: string[];
  images: string[];
  description: string;
  status: 'active' | 'inactive';
}

export default function ProductsManagement() {
  const [products, setProducts] = useState<Product[]>([
    {
      id: 1,
      name: 'Áo Sơ Mi Nam Cổ Điển',
      category: 'Áo Nam',
      price: 299000,
      originalPrice: 399000,
      stock: 50,
      colors: ['Trắng', 'Xanh', 'Đen'],
      sizes: ['S', 'M', 'L', 'XL'],
      images: ['https://via.placeholder.com/300x400/4A5568/FFFFFF?text=Ao+So+Mi'],
      description: 'Áo sơ mi nam cổ điển, chất liệu cotton cao cấp',
      status: 'active',
    },
    {
      id: 2,
      name: 'Áo Thun Nữ Basic',
      category: 'Áo Nữ',
      price: 199000,
      stock: 75,
      colors: ['Hồng', 'Trắng', 'Xám'],
      sizes: ['S', 'M', 'L'],
      images: ['https://via.placeholder.com/300x400/ED8936/FFFFFF?text=Ao+Thun+Nu'],
      description: 'Áo thun nữ basic, thoáng mát',
      status: 'active',
    },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    originalPrice: '',
    stock: '',
    colors: [] as string[],
    sizes: [] as string[],
    images: [] as string[],
    description: '',
    status: 'active' as 'active' | 'inactive',
  });

  const categories = ['Áo Nam', 'Áo Nữ', 'Quần Nam', 'Quần Nữ', 'Đầm/Váy', 'Áo Khoác'];
  const availableColors = ['Trắng', 'Đen', 'Xanh', 'Hồng', 'Xám', 'Vàng', 'Đỏ'];
  const availableSizes = ['S', 'M', 'L', 'XL', 'XXL'];

  const handleAdd = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      category: '',
      price: '',
      originalPrice: '',
      stock: '',
      colors: [],
      sizes: [],
      images: [],
      description: '',
      status: 'active',
    });
    setShowModal(true);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      category: product.category,
      price: product.price.toString(),
      originalPrice: product.originalPrice?.toString() || '',
      stock: product.stock.toString(),
      colors: [...product.colors],
      sizes: [...product.sizes],
      images: [...product.images],
      description: product.description,
      status: product.status,
    });
    setShowModal(true);
  };

  const handleSave = () => {
    const newProduct: Product = {
      id: editingProduct
        ? editingProduct.id
        : Math.max(...products.map((p) => p.id)) + 1,
      name: formData.name,
      category: formData.category,
      price: parseInt(formData.price),
      originalPrice: formData.originalPrice ? parseInt(formData.originalPrice) : undefined,
      stock: parseInt(formData.stock),
      colors: formData.colors,
      sizes: formData.sizes,
      images: formData.images,
      description: formData.description,
      status: formData.status,
    };

    if (editingProduct) {
      setProducts(products.map((p) => (p.id === editingProduct.id ? newProduct : p)));
    } else {
      setProducts([...products, newProduct]);
    }
    setShowModal(false);
  };

  const handleDelete = (id: number) => {
    if (confirm('Bạn có chắc muốn xóa sản phẩm này?')) {
      setProducts(products.filter((p) => p.id !== id));
    }
  };

  const toggleColor = (color: string) => {
    setFormData({
      ...formData,
      colors: formData.colors.includes(color)
        ? formData.colors.filter((c) => c !== color)
        : [...formData.colors, color],
    });
  };

  const toggleSize = (size: string) => {
    setFormData({
      ...formData,
      sizes: formData.sizes.includes(size)
        ? formData.sizes.filter((s) => s !== size)
        : [...formData.sizes, size],
    });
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
        <h1 className="text-3xl font-bold text-gray-800">Quản Lý Sản Phẩm</h1>
        <button
          onClick={handleAdd}
          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
        >
          + Thêm Sản Phẩm
        </button>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <div key={product.id} className="bg-white rounded-lg shadow overflow-hidden">
            <div className="relative h-48 bg-gray-200">
              {product.images.length > 0 && (
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  width={300}
                  height={400}
                  className="w-full h-full object-cover"
                />
              )}
              <span
                className={`absolute top-2 left-2 px-2 py-1 rounded text-xs font-semibold ${
                  product.status === 'active'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                {product.status === 'active' ? 'Hoạt động' : 'Ngừng bán'}
              </span>
            </div>
            <div className="p-4">
              <h3 className="font-semibold text-gray-800 mb-2">{product.name}</h3>
              <p className="text-sm text-gray-600 mb-2">Danh mục: {product.category}</p>
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-red-600 font-bold">
                  {formatCurrency(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-gray-400 line-through text-sm">
                    {formatCurrency(product.originalPrice)}
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600 mb-2">Tồn kho: {product.stock}</p>
              <p className="text-xs text-gray-500 mb-3 line-clamp-2">
                {product.description}
              </p>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleEdit(product)}
                  className="flex-1 bg-blue-600 text-white px-3 py-2 rounded text-sm hover:bg-blue-700"
                >
                  Sửa
                </button>
                <button
                  onClick={() => handleDelete(product.id)}
                  className="flex-1 bg-red-600 text-white px-3 py-2 rounded text-sm hover:bg-red-700"
                >
                  Xóa
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">
              {editingProduct ? 'Sửa Sản Phẩm' : 'Thêm Sản Phẩm'}
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên Sản Phẩm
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
                  Danh Mục
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="">Chọn danh mục</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Giá Bán
                </label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Giá Gốc (nếu có)
                </label>
                <input
                  type="number"
                  value={formData.originalPrice}
                  onChange={(e) =>
                    setFormData({ ...formData, originalPrice: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Số Lượng Tồn Kho
                </label>
                <input
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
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
                  <option value="inactive">Ngừng bán</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Màu Sắc
                </label>
                <div className="flex flex-wrap gap-2">
                  {availableColors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => toggleColor(color)}
                      className={`px-3 py-1 rounded border ${
                        formData.colors.includes(color)
                          ? 'bg-red-100 border-red-500 text-red-800'
                          : 'bg-white border-gray-300 text-gray-700'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kích Cỡ
                </label>
                <div className="flex flex-wrap gap-2">
                  {availableSizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => toggleSize(size)}
                      className={`px-3 py-1 rounded border ${
                        formData.sizes.includes(size)
                          ? 'bg-red-100 border-red-500 text-red-800'
                          : 'bg-white border-gray-300 text-gray-700'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  URL Hình Ảnh (cách nhau bởi dấu phẩy)
                </label>
                <input
                  type="text"
                  value={formData.images.join(', ')}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      images: e.target.value.split(',').map((url) => url.trim()),
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                  placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mô Tả
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={4}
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

