'use client';

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/hooks/useCart";

interface BienThe {
  mau_Sac: string;
  kich_Thuoc: string;
  so_Luong: number;
  gia_BienThe: number;
  gia_Giam: number | null;
  phanTramGiam: number | null;
}

interface ApiProduct {
  ma_SanPham: string;
  ten_SanPham: string;
  ma_DanhMuc: string;
  mo_Ta: string;
  trang_Thai: boolean;
  bienThes: BienThe[];
  hinhAnhs: { duongDan: string }[];
  danhMuc?: {
    ma_DanhMuc: string;
    ten_DanhMuc: string;
    ma_DanhMucCha: string | null;
    trang_Thai: boolean;
  };
}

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

export default function Home() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [categoryGroups, setCategoryGroups] = useState<CategoryGroup[]>([]);
  const [expandedParent, setExpandedParent] = useState<string | null>(null);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [categoryError, setCategoryError] = useState("");
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [productError, setProductError] = useState("");
  const { cartItemCount } = useCart();

  useEffect(() => {
    const updateAuthState = () => {
      const token = typeof window !== "undefined" ? localStorage.getItem("authToken") : null;
      setIsAuthenticated(!!token);
    };

    updateAuthState();

    const handleStorage = () => updateAuthState();
    if (typeof window !== "undefined") {
      window.addEventListener("storage", handleStorage);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("storage", handleStorage);
      }
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");
    localStorage.removeItem("authMessage");
    setIsAuthenticated(false);
    router.refresh();
  };

  useEffect(() => {
    const fetchCategories = async () => {
      setIsLoadingCategories(true);
      setCategoryError("");
      try {
        const response = await fetch("https://localhost:7064/api/DanhMuc");
        const data = await response.json();

        if (!response.ok || data?.success === false) {
          throw new Error(data?.message || "Không thể tải danh mục.");
        }

        const rawCategories: ApiCategory[] = data?.data ?? [];
        const parents = rawCategories.filter(
          (cat) => !cat.ma_DanhMucCha && cat.trang_Thai
        );

        const grouped: CategoryGroup[] = parents.map((parent) => ({
          parent,
          children: rawCategories.filter(
            (cat) => cat.ma_DanhMucCha === parent.ma_DanhMuc && cat.trang_Thai
          ),
        }));

        setCategoryGroups(grouped);
      } catch (error) {
        setCategoryError(
          error instanceof Error ? error.message : "Đã xảy ra lỗi."
        );
      } finally {
        setIsLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoadingProducts(true);
      setProductError("");
      try {
        const response = await fetch("https://localhost:7064/api/SanPham");
        const data = await response.json();

        if (!response.ok || data?.success === false) {
          throw new Error(data?.message || "Không thể tải sản phẩm.");
        }

        setProducts((data?.data as ApiProduct[]) ?? []);
      } catch (error) {
        setProductError(
          error instanceof Error ? error.message : "Đã xảy ra lỗi khi tải sản phẩm."
        );
      } finally {
        setIsLoadingProducts(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    if (!selectedCategory) return products;
    return products.filter(
      (product) => product.danhMuc?.ten_DanhMuc === selectedCategory
    );
  }, [products, selectedCategory]);

  // Helper function to get display price from product variants
  const getProductDisplayPrice = (product: ApiProduct) => {
    if (!product.bienThes || product.bienThes.length === 0) return null;
    
    // Get the lowest price (either discounted or original)
    const prices = product.bienThes.map(variant => 
      variant.gia_Giam ?? variant.gia_BienThe
    );
    return Math.min(...prices);
  };

  // Helper function to get original price from product variants
  const getProductOriginalPrice = (product: ApiProduct) => {
    if (!product.bienThes || product.bienThes.length === 0) return null;
    
    // Get the lowest original price
    const prices = product.bienThes.map(variant => variant.gia_BienThe);
    return Math.min(...prices);
  };

  // Helper function to calculate discount percentage
  const getProductDiscount = (product: ApiProduct) => {
    const displayPrice = getProductDisplayPrice(product);
    const originalPrice = getProductOriginalPrice(product);
    
    if (!displayPrice || !originalPrice || displayPrice >= originalPrice) return null;
    return Math.round((1 - displayPrice / originalPrice) * 100);
  };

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
              <Link
                href="/profile"
                className="text-gray-700 hover:text-red-600 font-medium hidden md:inline-flex items-center gap-2"
              >
                <span className="text-xl">👤</span>
                <span>Hồ sơ</span>
              </Link>
              <Link href="/cart" className="relative">
                <span className="text-2xl">🛒</span>
                {cartItemCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full min-w-[20px] h-5 flex items-center justify-center px-1">
                    {cartItemCount > 99 ? '99+' : cartItemCount}
                  </span>
                )}
              </Link>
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

        {isLoadingCategories ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-24 bg-white rounded-lg shadow-sm animate-pulse"
              />
            ))}
          </div>
        ) : categoryError ? (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {categoryError}
          </div>
        ) : (
          <div className="space-y-4">
            {categoryGroups.map(({ parent, children }) => {
              const isExpanded = expandedParent === parent.ma_DanhMuc;
              const hasChildren = children.length > 0;

              return (
                <div key={parent.ma_DanhMuc} className="bg-white rounded-lg shadow-sm">
                  <button
                    onClick={() =>
                      hasChildren
                        ? setExpandedParent((prev) =>
                            prev === parent.ma_DanhMuc ? null : parent.ma_DanhMuc
                          )
                        : setSelectedCategory((prev) =>
                            prev === parent.ten_DanhMuc ? null : parent.ten_DanhMuc
                          )
                    }
                    className="w-full flex items-center justify-between px-4 py-3 text-left"
                  >
                    <div>
                      <p className="font-semibold text-gray-800">{parent.ten_DanhMuc}</p>
                      {parent.ten_DanhMucCha && (
                        <p className="text-sm text-gray-500">{parent.ten_DanhMucCha}</p>
                      )}
                    </div>
                    <span className="text-gray-500">
                      {hasChildren ? (isExpanded ? "▲" : "▼") : "•"}
                    </span>
                  </button>

                  {hasChildren && isExpanded && (
                    <div className="px-4 pb-4 flex flex-wrap gap-2">
                      {children.map((child) => (
                        <button
                          key={child.ma_DanhMuc}
                          onClick={() =>
                            setSelectedCategory((prev) =>
                              prev === child.ten_DanhMuc ? null : child.ten_DanhMuc
                            )
                          }
                          className={`px-3 py-1 rounded-full text-sm border transition ${
                            selectedCategory === child.ten_DanhMuc
                              ? "bg-red-600 border-red-600 text-white"
                              : "border-gray-200 text-gray-700 hover:bg-gray-100"
                          }`}
                        >
                          {child.ten_DanhMuc}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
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

        {productError && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {productError}
          </div>
        )}

        {isLoadingProducts ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md animate-pulse h-80" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white border border-dashed border-gray-200 rounded-lg p-10 text-center text-gray-500">
            Không có sản phẩm nào cho danh mục này.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => {
              const displayPrice = getProductDisplayPrice(product);
              const originalPrice = getProductOriginalPrice(product);
              const discount = getProductDiscount(product);
              const imageSrc =
                product.hinhAnhs && product.hinhAnhs.length > 0
                  ? product.hinhAnhs[0].duongDan 
                  : `https://placehold.co/600x800/EEE/31343C?text=${encodeURIComponent(product.ten_SanPham)}`;
              
              // Get available sizes and colors from variants
              const availableSizes = product.bienThes 
                ? [...new Set(product.bienThes.map(v => v.kich_Thuoc))].join(', ')
                : '';
              const availableColors = product.bienThes 
                ? [...new Set(product.bienThes.map(v => v.mau_Sac))].length
                : 0;

              return (
                <Link
                  key={product.ma_SanPham}
                  href={`/productdetail/${product.ma_SanPham}`}
                  className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow group"
                >
                  <div className="relative overflow-hidden">
                    <Image
                      src={imageSrc}
                      alt={product.ten_SanPham}
                      width={300}
                      height={400}
                      className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    {discount && (
                      <span className="absolute top-2 left-2 bg-red-600 text-white px-2 py-1 rounded text-xs font-semibold">
                        -{discount}%
                      </span>
                    )}
                    <button className="absolute top-2 right-2 bg-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50">
                      ❤️
                    </button>
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>{product.danhMuc?.ten_DanhMuc ?? 'Danh mục'}</span>
                      {availableSizes && <span>{availableSizes}</span>}
                    </div>
                    <h3 className="font-semibold text-gray-800 line-clamp-2 min-h-[3rem]">
                      {product.ten_SanPham}
                    </h3>
                    <p className="text-sm text-gray-500 line-clamp-2 min-h-[2.5rem]">
                      {product.mo_Ta}
                    </p>
                    {displayPrice && (
                      <div className="flex items-center space-x-2">
                        <span className="text-red-600 font-bold text-lg">
                          {formatPrice(displayPrice)}
                        </span>
                        {originalPrice && originalPrice > displayPrice && (
                          <span className="text-gray-400 line-through text-sm">
                            {formatPrice(originalPrice)}
                          </span>
                        )}
                      </div>
                    )}
                    {availableColors > 0 && (
                      <p className="text-xs text-gray-500">
                        {availableColors} màu sắc
                      </p>
                    )}
                    <div className="w-full mt-2 bg-red-50 text-red-600 py-2 rounded text-center font-semibold">
                      Mua ngay 
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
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
