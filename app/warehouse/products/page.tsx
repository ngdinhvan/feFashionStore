'use client';

import { useState } from 'react';
import Image from 'next/image';

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  image: string;
  colors: string[];
  sizes: string[];
}

export default function WarehouseProductsPage() {
  const [products, setProducts] = useState<Product[]>([
    {
      id: 1,
      name: 'Áo Sơ Mi Nam Cổ Điển',
      category: 'Áo Nam',
      price: 299000,
      stock: 50,
      image: 'https://via.placeholder.com/300x400/4A5568/FFFFFF?text=Ao+So+Mi',
      colors: ['Trắng', 'Xanh', 'Đen'],
      sizes: ['S', 'M', 'L', 'XL'],
    },
    {
      id: 2,
      name: 'Áo Thun Nữ Basic',
      category: 'Áo Nữ',
      price: 199000,
      stock: 75,
      image: 'https://via.placeholder.com/300x400/ED8936/FFFFFF?text=Ao+Thun+Nu',
      colors: ['Hồng', 'Trắng', 'Xám'],
      sizes: ['S', 'M', 'L'],
    },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    quantity: '',
    action: 'add' as 'add' | 'restock',
  });

  const categories = ['Áo Nam', 'Áo Nữ', 'Quần Nam', 'Quần Nữ', 'Đầm/Váy', 'Áo Khoác'];

  const handleAddStock = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      category: product.category,
      quantity: '',
      action: 'restock',
    });
    setShowModal(true);
  };

  const handleAddNewProduct = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      category: '',
      quantity: '',
      action: 'add',
    });
    setShowModal(true);
  };

  const handleSave = () => {
    if (formData.action === 'restock' && editingProduct) {
      // Nhập thêm hàng
      setProducts(
        products.map((p) =>
          p.id === editingProduct.id
            ? { ...p, stock: p.stock + parseInt(formData.quantity) }
            : p
        )
      );
    } else if (formData.action === 'add') {
      // Thêm sản phẩm mới
      const newProduct: Product = {
        id: Math.max(...products.map((p) => p.id)) + 1,
        name: formData.name,
        category: formData.category,
        price: 0, // Giá sẽ được admin set
        stock: parseInt(formData.quantity),
        image: 'https://via.placeholder.com/300x400',
        colors: [],
        sizes: [],
      };
      setProducts([...products, newProduct]);
    }
    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Quản Lý Sản Phẩm & Tồn Kho</h1>
        <button
          onClick={handleAddNewProduct}
          className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
        >
          + Thêm Sản Phẩm Mới
        </button>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <div key={product.id} className="bg-white rounded-lg shadow overflow-hidden">
            <div className="relative h-48 bg-gray-200">
              <Image
                src={product.image}
                alt={product.name}
                width={300}
                height={400}
                className="w-full h-full object-cover"
              />
              <span
                className={`absolute top-2 left-2 px-2 py-1 rounded text-xs font-semibold ${
                  product.stock > 20
                    ? 'bg-green-100 text-green-800'
                    : product.stock > 10
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                Tồn: {product.stock}
              </span>
            </div>
            <div className="p-4">
              <h3 className="font-semibold text-gray-800 mb-2">{product.name}</h3>
              <p className="text-sm text-gray-600 mb-2">Danh mục: {product.category}</p>
              <div className="flex items-center justify-between mt-4">
                <span className="text-sm text-gray-600">
                  Tồn kho: <strong>{product.stock}</strong>
                </span>
                <button
                  onClick={() => handleAddStock(product)}
                  className="bg-purple-600 text-white px-3 py-1 rounded text-sm hover:bg-purple-700"
                >
                  Nhập Hàng
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">
              {formData.action === 'restock' ? 'Nhập Thêm Hàng' : 'Thêm Sản Phẩm Mới'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên Sản Phẩm
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  disabled={formData.action === 'restock'}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-gray-100"
                />
              </div>
              {formData.action === 'add' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Danh Mục
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Chọn danh mục</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {formData.action === 'restock' ? 'Số Lượng Nhập Thêm' : 'Số Lượng Ban Đầu'}
                </label>
                <input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Nhập số lượng"
                />
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={handleSave}
                className="flex-1 bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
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

