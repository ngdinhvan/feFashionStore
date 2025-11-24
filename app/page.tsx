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
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedCategoryName, setSelectedCategoryName] = useState<string | null>(null);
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
    if (!selectedCategoryId) return products;
    return products.filter(
      (product) =>
        product.ma_DanhMuc === selectedCategoryId ||
        product.danhMuc?.ma_DanhMuc === selectedCategoryId
    );
  }, [products, selectedCategoryId]);

  const clearCategorySelection = () => {
    setSelectedCategoryId(null);
    setSelectedCategoryName(null);
  };

  const handleCategorySelection = (id: string, name: string) => {
    if (selectedCategoryId === id) {
      clearCategorySelection();
      return;
    }
    setSelectedCategoryId(id);
    setSelectedCategoryName(name);
  };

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
    <div className="min-h-screen bg-slate-50 text-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/85 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex h-16 items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-full bg-red-600 text-white flex items-center justify-center font-bold">
                Y
              </div>
              <div>
                <p className="text-lg font-semibold text-slate-900">YODY</p>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">fashion</p>
              </div>
            </Link>

            <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
              <Link href="/" className="hover:text-red-600 transition">Trang chủ</Link>
              <button
                onClick={clearCategorySelection}
                className="hover:text-red-600 transition"
              >
                Tất cả sản phẩm
              </button>
              <a href="#categories" className="hover:text-red-600 transition">Danh mục</a>
              <a href="#best-seller" className="hover:text-red-600 transition">Bán chạy</a>
              <a href="#footer" className="hover:text-red-600 transition">Liên hệ</a>
            </nav>

            <div className="hidden md:flex flex-1 max-w-md mx-4">
              <div className="relative w-full">
                <input
                  type="text"
                  placeholder="Tìm kiếm áo polo, sơ mi, quần tây..."
                  className="w-full rounded-full border border-slate-200 bg-white/60 px-5 py-2.5 pr-12 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />
                <button className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-red-600 px-3 py-1 text-white">
                  🔍
                </button>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Link
                href="/profile"
                className="hidden md:inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-red-600"
              >
                <span className="text-lg">👤</span>
                <span>Hồ sơ</span>
              </Link>
              <Link
                href="/orders"
                className="hidden md:inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-red-600"
              >
                <span className="text-lg">📦</span>
                <span>Đơn hàng</span>
              </Link>
              <Link href="/cart" className="relative text-2xl">
                🛒
                {cartItemCount > 0 && (
                  <span className="absolute -top-2 -right-3 bg-red-600 text-white text-[10px] rounded-full min-w-[20px] h-5 flex items-center justify-center px-1 font-semibold">
                    {cartItemCount > 99 ? "99+" : cartItemCount}
                  </span>
                )}
              </Link>
              {isAuthenticated ? (
                <button
                  onClick={handleLogout}
                  className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-red-200 hover:text-red-600"
                >
                  Đăng xuất
                </button>
              ) : (
                <div className="flex items-center gap-3 text-sm font-semibold">
                  <Link href="/login" className="text-slate-600 hover:text-red-600">
                    Đăng nhập
                  </Link>
                  <Link
                    href="/register"
                    className="rounded-full bg-slate-900 px-4 py-2 text-white hover:bg-slate-800"
                  >
                    Tham gia
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-linear-to-br from-red-600 via-red-500 to-rose-500 text-white">
        <div className="max-w-6xl mx-auto px-4 py-16 lg:py-20">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div className="space-y-6">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1 text-sm font-semibold uppercase tracking-wide">
                NEW SEASON • 2024
              </span>
              <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
                Tủ đồ hiện đại cho phong cách năng động.
              </h1>
              <p className="text-lg text-white/80">
                Bộ sưu tập tối giản với những đường cắt tinh tế, chất liệu cao cấp và bảng màu trung tính - sẵn sàng nâng cấp phong cách mỗi ngày của bạn.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  href="/products"
                  className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-red-600 shadow-lg shadow-red-900/20 hover:-translate-y-0.5 transition"
                >
                  Xem bộ sưu tập
                </Link>
                <button className="rounded-full border border-white/60 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10">
                  Lịch thử đồ
                </button>
              </div>
              <div className="grid grid-cols-3 gap-6 border-t border-white/20 pt-6 text-sm font-semibold">
                <div>
                  <p className="text-3xl font-bold">120K+</p>
                  <p className="text-white/70">Khách hàng trung thành</p>
                </div>
                <div>
                  <p className="text-3xl font-bold">350+</p>
                  <p className="text-white/70">Thiết kế độc quyền</p>
                </div>
                <div>
                  <p className="text-3xl font-bold">48h</p>
                  <p className="text-white/70">Giao nhanh toàn quốc</p>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-4 rounded-3xl bg-white/10 blur-3xl" aria-hidden />
              <div className="relative rounded-3xl bg-white/10 p-6 backdrop-blur">
                <div className="grid gap-6">
                  <div className="rounded-2xl bg-white/90 p-5 text-slate-900 shadow-2xl shadow-red-900/10">
                    <p className="text-sm uppercase tracking-wide text-slate-500">Luxury line</p>
                    <p className="text-2xl font-semibold mb-2">Minimal Blazer</p>
                    <p className="text-sm text-slate-500">Chất liệu wool pha silk • Form slim</p>
                    <p className="mt-4 text-3xl font-bold text-red-600">2.190.000đ</p>
                  </div>
                  <div className="rounded-2xl border border-white/30 p-5 text-white/90">
                    <p className="text-sm uppercase tracking-widest text-white/60">Exclusive</p>
                    <p className="text-2xl font-semibold">Urban Essentials</p>
                    <p className="text-sm text-white/70">Quần áo basic phối layer linh hoạt.</p>
                    <div className="mt-4 flex items-center gap-3 text-sm">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10">S</span>
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10">M</span>
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10">L</span>
                      <span className="text-white/60">+4</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -right-6 -bottom-6 rounded-3xl bg-white text-slate-900 px-6 py-4 shadow-2xl">
                <p className="text-sm font-semibold text-slate-500">Đang xem</p>
                <p className="text-lg font-semibold">Bộ sưu tập F/W 24</p>
                <p className="text-xs text-slate-400">Cập nhật phút 12 • 3 người cùng xem</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="max-w-6xl mx-auto px-4 py-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
              Phân loại
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">Chọn nhanh theo nhu cầu</h2>
          </div>
          <button
            onClick={clearCategorySelection}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:border-red-200 hover:text-red-600"
          >
            Xem tất cả
          </button>
        </div>

        {isLoadingCategories ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-40 rounded-2xl bg-white shadow-sm shadow-slate-200 animate-pulse"
              />
            ))}
          </div>
        ) : categoryError ? (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">
            {categoryError}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {categoryGroups.map(({ parent, children }) => {
              const isExpanded = expandedParent === parent.ma_DanhMuc;
              const hasChildren = children.length > 0;
              const isActive = selectedCategoryId === parent.ma_DanhMuc;

              return (
                <div
                  key={parent.ma_DanhMuc}
                  className={`rounded-2xl border bg-white/90 p-5 shadow-lg shadow-slate-200/40 transition hover:-translate-y-1 ${
                    isActive ? "border-red-200 shadow-red-100" : "border-transparent"
                  }`}
                >
                  <button
                    onClick={() =>
                      hasChildren
                        ? setExpandedParent((prev) =>
                            prev === parent.ma_DanhMuc ? null : parent.ma_DanhMuc
                          )
                        : handleCategorySelection(parent.ma_DanhMuc, parent.ten_DanhMuc)
                    }
                    className="flex w-full items-start justify-between text-left"
                  >
                    <div>
                      <p className="text-sm uppercase tracking-wide text-slate-500">
                        {parent.ten_DanhMucCha || "Bộ sưu tập"}
                      </p>
                      <h3 className="mt-1 text-xl font-semibold text-slate-900">
                        {parent.ten_DanhMuc}
                      </h3>
                    </div>
                    {hasChildren && (
                      <span className="text-lg text-slate-400">
                        {isExpanded ? "−" : "+"}
                      </span>
                    )}
                  </button>

                  {hasChildren && (
                    <div className="mt-4 space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                        Mẫu nổi bật
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {children.slice(0, 6).map((child) => (
                          <button
                            key={child.ma_DanhMuc}
                            onClick={() =>
                              handleCategorySelection(child.ma_DanhMuc, child.ten_DanhMuc)
                            }
                            className={`rounded-full px-3 py-1 text-sm font-medium transition ${
                              selectedCategoryId === child.ma_DanhMuc
                                ? "bg-red-600 text-white"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                          >
                            {child.ten_DanhMuc}
                          </button>
                        ))}
                      </div>

                      {children.length > 6 && (
                        <p className="text-xs text-slate-400">+{children.length - 6} danh mục nữa</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Products */}
      <section id="best-seller" className="max-w-6xl mx-auto px-4 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
              Sản phẩm
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              {selectedCategoryName ? `BST ${selectedCategoryName}` : "Best seller tháng này"}
            </h2>
          </div>
          {selectedCategoryId && (
            <button
              onClick={clearCategorySelection}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:border-red-200 hover:text-red-600"
            >
              Xem tất cả
            </button>
          )}
        </div>

        {productError && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">
            {productError}
          </div>
        )}

        {isLoadingProducts ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="h-96 rounded-3xl bg-white shadow animate-pulse" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white/80 p-10 text-center text-slate-500">
            Không có sản phẩm nào cho danh mục này.
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => {
              const displayPrice = getProductDisplayPrice(product);
              const originalPrice = getProductOriginalPrice(product);
              const discount = getProductDiscount(product);
              const imageSrc =
                product.hinhAnhs && product.hinhAnhs.length > 0
                  ? product.hinhAnhs[0].duongDan
                  : `https://placehold.co/600x800/EEE/31343C?text=${encodeURIComponent(product.ten_SanPham)}`;

              const availableSizes = product.bienThes
                ? [...new Set(product.bienThes.map((v) => v.kich_Thuoc))].join(", ")
                : "";
              const availableColors = product.bienThes
                ? [...new Set(product.bienThes.map((v) => v.mau_Sac))].length
                : 0;

              return (
                <Link
                  key={product.ma_SanPham}
                  href={`/productdetail/${product.ma_SanPham}`}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-lg shadow-slate-200/50 transition hover:-translate-y-1 hover:shadow-2xl"
                >
                  <div className="relative overflow-hidden">
                    <Image
                      src={imageSrc}
                      alt={product.ten_SanPham}
                      width={400}
                      height={500}
                      className="h-72 w-full object-cover transition duration-500 group-hover:scale-110"
                    />
                    {discount && (
                      <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-red-600">
                        -{discount}%
                      </span>
                    )}
                    <button className="absolute right-4 top-4 rounded-full bg-white/80 p-2 text-slate-500 opacity-0 transition group-hover:opacity-100 hover:text-red-500">
                      ❤️
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-400">
                      <span>{product.danhMuc?.ten_DanhMuc ?? "Danh mục"}</span>
                      {availableSizes && <span>{availableSizes}</span>}
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 line-clamp-2 min-h-12">
                      {product.ten_SanPham}
                    </h3>
                    <p className="text-sm text-slate-500 line-clamp-2 min-h-10">
                      {product.mo_Ta}
                    </p>
                    {displayPrice && (
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-semibold text-slate-900">
                          {formatPrice(displayPrice)}
                        </span>
                        {originalPrice && originalPrice > displayPrice && (
                          <span className="text-sm text-slate-400 line-through">
                            {formatPrice(originalPrice)}
                          </span>
                        )}
                      </div>
                    )}
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{availableColors > 0 ? `${availableColors} màu sắc` : "Màu cơ bản"}</span>
                      <span>Sẵn hàng</span>
                    </div>
                    <div className="mt-auto rounded-2xl bg-slate-900/95 py-3 text-center text-sm font-semibold text-white transition group-hover:bg-red-600">
                      Mua ngay
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-4 py-16">
          <div className="rounded-3xl border border-white/10 bg-linear-to-r from-slate-900 to-slate-800 p-8 lg:p-12">
            <div className="grid gap-8 lg:grid-cols-[2fr,1fr]">
              <div className="space-y-4">
                <p className="text-sm font-semibold uppercase tracking-[0.4em] text-white/50">
                  Insider club
                </p>
                <h2 className="text-3xl font-bold leading-tight">
                  Nhận ưu đãi độc quyền, ra mắt sớm và quà tặng sinh nhật.
                </h2>
                <p className="text-white/70">
                  Gia nhập cộng đồng yêu thời trang để cập nhật xu hướng nhanh nhất, ưu đãi thành viên và workshop stylist 1:1.
                </p>
                <div className="flex flex-wrap gap-3">
                  <input
                    type="email"
                    placeholder="Email của bạn"
                    className="w-full max-w-xs rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm text-white placeholder:text-white/50 focus:border-white focus:outline-none"
                  />
                  <button className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 hover:-translate-y-0.5 transition">
                    Đăng ký ngay
                  </button>
                </div>
              </div>
              <div className="space-y-4 rounded-2xl bg-white/5 p-6 backdrop-blur">
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-white/40">
                  Lợi ích
                </p>
                <ul className="space-y-3 text-sm text-white/80">
                  <li>• Ưu đãi 15% cho đơn đầu tiên</li>
                  <li>• Flash sale riêng thành viên</li>
                  <li>• Ưu tiên đổi trả trong 30 ngày</li>
                  <li>• Trải nghiệm fitting cá nhân</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="footer" className="bg-slate-950 text-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="h-10 w-10 rounded-full bg-white text-slate-900 flex items-center justify-center font-bold">
                  Y
                </div>
                <p className="text-lg font-semibold">YODY</p>
              </div>
              <p className="mt-4 text-sm text-slate-400">
                Chúng tôi tin vào phong cách sống hiện đại, tối giản nhưng giàu cảm hứng. Sản phẩm được chế tác từ chất liệu chọn lọc và sản xuất bền vững.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.4em] text-slate-500">
                Dịch vụ
              </p>
              <ul className="mt-4 space-y-2 text-sm text-slate-300">
                <li>Hướng dẫn mua hàng</li>
                <li>Chính sách hoàn tiền</li>
                <li>Giao nhanh 48h</li>
                <li>Trung tâm bảo hành</li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.4em] text-slate-500">
                Liên hệ
              </p>
              <ul className="mt-4 space-y-2 text-sm text-slate-300">
                <li>Hotline: 1900 9999</li>
                <li>Email: support@yody.vn</li>
                <li>Giờ làm việc: 8:00 - 22:00</li>
                <li>Store: 120 Nguyễn Trãi, Q.1</li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.4em] text-slate-500">
                Kết nối
              </p>
              <div className="mt-4 flex gap-3">
                {["📘", "📷", "🎧", "🎬"].map((icon) => (
                  <button
                    key={icon}
                    className="h-10 w-10 rounded-full border border-white/10 bg-white/5 text-lg"
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-10 border-t border-white/10 pt-6 text-center text-xs text-slate-500">
            © 2024 YODY. Crafted with intention in Việt Nam.
          </div>
        </div>
      </footer>
    </div>
  );
}
