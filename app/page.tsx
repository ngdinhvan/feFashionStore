'use client';

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  badge?: string;
}

interface Category {
  id: number;
  name: string;
  icon: string;
  slug: string;
}

const categories: Category[] = [
  { id: 1, name: "Áo Nam", icon: "👔", slug: "ao-nam" },
  { id: 2, name: "Áo Nữ", icon: "👗", slug: "ao-nu" },
  { id: 3, name: "Quần Nam", icon: "👖", slug: "quan-nam" },
  { id: 4, name: "Quần Nữ", icon: "🩱", slug: "quan-nu" },
  { id: 5, name: "Đầm/Váy", icon: "👚", slug: "dam-vay" },
  { id: 6, name: "Áo Khoác", icon: "🧥", slug: "ao-khoac" },
  { id: 7, name: "Phụ Kiện", icon: "🧢", slug: "phu-kien" },
  { id: 8, name: "Giày Dép", icon: "👟", slug: "giay-dep" },
];

const products: Product[] = [
  {
    id: 1,
    name: "Áo Sơ Mi Nam Cổ Điển",
    price: 299000,
    originalPrice: 399000,
    image: "https://via.placeholder.com/300x400/4A5568/FFFFFF?text=Ao+So+Mi+Nam",
    category: "Áo Nam",
    badge: "Hot",
  },
  {
    id: 2,
    name: "Áo Thun Nữ Basic",
    price: 199000,
    image: "https://via.placeholder.com/300x400/ED8936/FFFFFF?text=Ao+Thun+Nu",
    category: "Áo Nữ",
  },
  {
    id: 3,
    name: "Quần Jeans Nam Slim",
    price: 599000,
    originalPrice: 799000,
    image: "https://via.placeholder.com/300x400/2D3748/FFFFFF?text=Quan+Jeans",
    category: "Quần Nam",
    badge: "Sale",
  },
  {
    id: 4,
    name: "Đầm Maxi Cổ Điển",
    price: 499000,
    image: "https://via.placeholder.com/300x400/E53E3E/FFFFFF?text=Dam+Maxi",
    category: "Đầm/Váy",
  },
  {
    id: 5,
    name: "Áo Khoác Hoodie",
    price: 449000,
    originalPrice: 599000,
    image: "https://via.placeholder.com/300x400/805AD5/FFFFFF?text=Hoodie",
    category: "Áo Khoác",
    badge: "New",
  },
  {
    id: 6,
    name: "Quần Short Nữ",
    price: 249000,
    image: "https://via.placeholder.com/300x400/F6AD55/FFFFFF?text=Short+Nu",
    category: "Quần Nữ",
  },
  {
    id: 7,
    name: "Áo Polo Nam",
    price: 349000,
    image: "https://via.placeholder.com/300x400/38B2AC/FFFFFF?text=Polo+Nam",
    category: "Áo Nam",
  },
  {
    id: 8,
    name: "Chân Váy Xếp Ly",
    price: 279000,
    image: "https://via.placeholder.com/300x400/FC8181/FFFFFF?text=Chan+Vay",
    category: "Đầm/Váy",
  },
  {
    id: 9,
    name: "Áo Cardigan Nữ",
    price: 399000,
    originalPrice: 549000,
    image: "https://via.placeholder.com/300x400/9F7AEA/FFFFFF?text=Cardigan",
    category: "Áo Khoác",
    badge: "Sale",
  },
  {
    id: 10,
    name: "Quần Tây Nam",
    price: 459000,
    image: "https://via.placeholder.com/300x400/4FD1C7/FFFFFF?text=Quan+Tay",
    category: "Quần Nam",
  },
  {
    id: 11,
    name: "Áo Blazer Nữ",
    price: 699000,
    originalPrice: 899000,
    image: "https://via.placeholder.com/300x400/F56565/FFFFFF?text=Blazer",
    category: "Áo Khoác",
    badge: "Hot",
  },
  {
    id: 12,
    name: "Áo Phông Unisex",
    price: 179000,
    image: "https://via.placeholder.com/300x400/48BB78/FFFFFF?text=Phong+Unisex",
    category: "Áo Nam",
  },
];

export default function Home() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const updateAuthState = () => {
      const token = typeof window !== "undefined" ? localStorage.getItem("authToken") : null;
      setIsAuthenticated(!!token);
    };

    updateAuthState();

    window.addEventListener("storage", updateAuthState);
    return () => {
      window.removeEventListener("storage", updateAuthState);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");
    localStorage.removeItem("authMessage");
    setIsAuthenticated(false);
    router.refresh();
  };

  const filteredProducts = selectedCategory
    ? products.filter((p) => p.category === selectedCategory)
    : products;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold text-red-600">YODY</h1>
            </div>
            
            {/* Search Bar */}
            <div className="flex-1 max-w-2xl mx-8">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Tìm kiếm sản phẩm..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-red-500"
                />
                <button className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-red-600 text-white px-4 py-1 rounded-full hover:bg-red-700">
                  🔍
                </button>
              </div>
            </div>

            {/* Cart & Account */}
            <div className="flex items-center space-x-4">
              <button className="relative">
                <span className="text-2xl">🛒</span>
                <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  0
                </span>
              </button>
              {isAuthenticated ? (
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-full border border-gray-200 text-gray-700 hover:bg-gray-100 font-medium transition"
                >
                  Đăng xuất
                </button>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="text-gray-700 hover:text-red-600 font-medium"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    href="/register"
                    className="px-4 py-2 rounded-full border border-red-200 text-red-600 hover:bg-red-50 font-medium transition"
                  >
                    Đăng ký
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="bg-gradient-to-r from-red-600 to-red-800 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-4xl font-bold mb-4">Mùa Sale Lớn Nhất Năm</h2>
            <p className="text-xl mb-6">Giảm đến 50% cho tất cả sản phẩm</p>
            <button className="bg-white text-red-600 px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition">
              Mua Ngay
            </button>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Danh Mục Sản Phẩm</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(
                selectedCategory === category.name ? null : category.name
              )}
              className={`flex flex-col items-center justify-center p-4 rounded-lg transition-all ${
                selectedCategory === category.name
                  ? "bg-red-600 text-white shadow-lg scale-105"
                  : "bg-white hover:bg-gray-100 shadow-sm"
              }`}
            >
              <span className="text-4xl mb-2">{category.icon}</span>
              <span className="text-sm font-medium text-center">{category.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Products */}
      <section className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            {selectedCategory ? `Sản Phẩm ${selectedCategory}` : "Sản Phẩm Nổi Bật"}
          </h2>
          {selectedCategory && (
            <button
              onClick={() => setSelectedCategory(null)}
              className="text-red-600 hover:underline"
            >
              Xem tất cả
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow cursor-pointer group"
            >
              <div className="relative overflow-hidden">
                <Image
                  src={product.image}
                  alt={product.name}
                  width={300}
                  height={400}
                  className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-300"
                />
                {product.badge && (
                  <span className="absolute top-2 left-2 bg-red-600 text-white px-2 py-1 rounded text-xs font-semibold">
                    {product.badge}
                  </span>
                )}
                <button className="absolute top-2 right-2 bg-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50">
                  ❤️
                </button>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2 h-12">
                  {product.name}
                </h3>
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-red-600 font-bold text-lg">
                    {formatPrice(product.price)}
                  </span>
                  {product.originalPrice && (
                    <span className="text-gray-400 line-through text-sm">
                      {formatPrice(product.originalPrice)}
                    </span>
                  )}
                </div>
                {product.originalPrice && (
                  <span className="text-green-600 text-sm font-medium">
                    Giảm {Math.round((1 - product.price / product.originalPrice) * 100)}%
                  </span>
                )}
                <button className="w-full mt-3 bg-red-600 text-white py-2 rounded hover:bg-red-700 transition">
                  Thêm vào giỏ
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">Về Chúng Tôi</h3>
              <p className="text-gray-400">
                YODY - Thời trang chất lượng, giá cả phải chăng cho mọi người
              </p>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-4">Hỗ Trợ</h3>
              <ul className="space-y-2 text-gray-400">
                <li>Hướng dẫn mua hàng</li>
                <li>Chính sách đổi trả</li>
                <li>Giao hàng</li>
                <li>Thanh toán</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-4">Liên Hệ</h3>
              <ul className="space-y-2 text-gray-400">
                <li>Hotline: 1900 9999</li>
                <li>Email: support@yody.vn</li>
                <li>Giờ làm việc: 8:00 - 22:00</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-4">Theo Dõi Chúng Tôi</h3>
              <div className="flex space-x-4">
                <button className="bg-gray-800 p-2 rounded hover:bg-gray-700">📘</button>
                <button className="bg-gray-800 p-2 rounded hover:bg-gray-700">📷</button>
                <button className="bg-gray-800 p-2 rounded hover:bg-gray-700">📹</button>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>© 2024 YODY. Tất cả quyền được bảo lưu.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
