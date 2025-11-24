'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';

interface BienThe {
  mau_Sac: string;
  kich_Thuoc: string;
  so_Luong: number;
  gia_BienThe: number;
  gia_Giam: number | null;
  phanTramGiam: number | null;
}

interface ProductDetail {
  ma_SanPham: string;
  ten_SanPham: string;
  ma_DanhMuc: string;
  mo_Ta: string;
  trang_Thai: boolean;
  bienThes: BienThe[];
  hinhAnhs: Array<{ duongDan: string }>;
  danhMuc?: {
    ma_DanhMuc: string;
    ten_DanhMuc: string;
    ma_DanhMucCha: string | null;
    trang_Thai: boolean;
  };
}

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const productId = params?.id;

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  useEffect(() => {
    if (!productId) return;

    const fetchProduct = async () => {
      setIsLoading(true);
      setError('');
      try {
        const response = await fetch(`https://localhost:7064/api/SanPham/${productId}`);
        const data = await response.json();

        if (!response.ok || data?.success === false) {
          throw new Error(data?.message || 'Không thể tải thông tin sản phẩm.');
        }

        const productData = data?.data || data;
        setProduct(productData);
        
        if (productData?.hinhAnhs?.length) {
          setSelectedImage(productData.hinhAnhs[0].duongDan);
        }
        
        // Set default selected color and size from first variant
        if (productData?.bienThes?.length > 0) {
          const firstVariant = productData.bienThes[0];
          setSelectedColor(firstVariant.mau_Sac);
          setSelectedSize(firstVariant.kich_Thuoc);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Đã xảy ra lỗi.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  // Get selected variant based on color and size
  const selectedVariant = useMemo(() => {
    if (!product || !selectedColor || !selectedSize) return null;
    return product.bienThes?.find(
      (v) => v.mau_Sac === selectedColor && v.kich_Thuoc === selectedSize
    ) || null;
  }, [product, selectedColor, selectedSize]);

  // Get available colors and sizes
  const availableColors = useMemo(() => {
    if (!product?.bienThes) return [];
    return [...new Set(product.bienThes.map((v) => v.mau_Sac))];
  }, [product]);

  const availableSizes = useMemo(() => {
    if (!product?.bienThes || !selectedColor) return [];
    return [
      ...new Set(
        product.bienThes
          .filter((v) => v.mau_Sac === selectedColor)
          .map((v) => v.kich_Thuoc)
      ),
    ];
  }, [product, selectedColor]);

  const displayPrice = useMemo(
    () => selectedVariant?.gia_Giam ?? selectedVariant?.gia_BienThe ?? 0,
    [selectedVariant]
  );
  const originalPrice = useMemo(
    () => (selectedVariant?.gia_Giam ? selectedVariant.gia_BienThe : null),
    [selectedVariant]
  );
  const discountPercent = useMemo(() => selectedVariant?.phanTramGiam ?? null, [selectedVariant]);
  const stockQuantity = useMemo(() => selectedVariant?.so_Luong ?? 0, [selectedVariant]);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin h-12 w-12 border-4 border-gray-200 border-t-red-500 rounded-full" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white border border-gray-200 rounded-lg p-8 text-center space-y-4">
          <p className="text-gray-600">{error || 'Không tìm thấy sản phẩm.'}</p>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
          >
            Quay lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <nav className="text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-red-600">
            Trang chủ
          </Link>{' '}
          /{' '}
          <Link href="/" className="hover:text-red-600">
            Sản phẩm
          </Link>{' '}
          / <span className="text-gray-700">{product.ten_SanPham}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 bg-white p-6 rounded-2xl shadow-sm">
          <div className="space-y-4">
            <div className="relative aspect-[3/4] rounded-2xl bg-gray-100 overflow-hidden">
              {selectedImage && (
                <Image
                  src={selectedImage}
                  alt={product.ten_SanPham}
                  fill
                  className="object-contain"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              )}
            </div>

            {product.hinhAnhs && product.hinhAnhs.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {product.hinhAnhs.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(image.duongDan)}
                    className={`relative w-24 h-24 rounded-xl border overflow-hidden ${
                      selectedImage === image.duongDan ? 'border-red-500' : 'border-gray-200'
                    }`}
                  >
                    <Image
                      src={image.duongDan}
                      alt={`${product.ten_SanPham} - ${index + 1}`}
                      fill
                      className="object-cover"
                      sizes="96px"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-sm uppercase tracking-wide text-gray-400">
                {product.danhMuc?.ten_DanhMuc}
              </p>
              <h1 className="text-3xl font-semibold text-gray-900 mt-2">{product.ten_SanPham}</h1>
            </div>

            <div className="flex items-end gap-3">
              <span className="text-4xl font-bold text-red-600">
                {formatPrice(displayPrice)}
              </span>
              {originalPrice && originalPrice > displayPrice && (
                <span className="text-lg text-gray-400 line-through">
                  {formatPrice(originalPrice)}
                </span>
              )}
              {discountPercent && (
                <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm font-semibold">
                  -{discountPercent}%
                </span>
              )}
            </div>

            <p className="text-gray-600 leading-relaxed">{product.mo_Ta}</p>

            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <span className="text-gray-500 w-24 pt-2">Màu sắc:</span>
                <div className="flex flex-wrap gap-2">
                  {availableColors.map((color) => {
                    const isAvailable = product.bienThes?.some((v) => v.mau_Sac === color);
                    return (
                      <button
                        key={color}
                        onClick={() => {
                          setSelectedColor(color);
                          // Auto-select first available size for this color
                          const sizesForColor = product.bienThes
                            ?.filter((v) => v.mau_Sac === color)
                            .map((v) => v.kich_Thuoc) || [];
                          if (sizesForColor.length > 0 && !sizesForColor.includes(selectedSize || '')) {
                            setSelectedSize(sizesForColor[0]);
                          }
                        }}
                        disabled={!isAvailable}
                        className={`px-4 py-2 rounded-full border text-sm font-medium transition ${
                          selectedColor === color
                            ? 'border-red-500 bg-red-50 text-red-600'
                            : 'border-gray-200 text-gray-700 hover:border-gray-300'
                        } ${!isAvailable ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="text-gray-500 w-24 pt-2">Kích thước:</span>
                <div className="flex flex-wrap gap-2">
                  {availableSizes.map((size) => {
                    const variant = product.bienThes?.find(
                      (v) => v.mau_Sac === selectedColor && v.kich_Thuoc === size
                    );
                    const isAvailable = variant && variant.so_Luong > 0;
                    return (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        disabled={!isAvailable}
                        className={`px-4 py-2 rounded-full border text-sm font-medium transition ${
                          selectedSize === size
                            ? 'border-red-500 bg-red-50 text-red-600'
                            : 'border-gray-200 text-gray-700 hover:border-gray-300'
                        } ${!isAvailable ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-gray-500 w-24">Tồn kho:</span>
                <span className={`font-semibold ${stockQuantity > 0 ? 'text-gray-900' : 'text-red-600'}`}>
                  {stockQuantity > 0 ? `${stockQuantity} sản phẩm` : 'Hết hàng'}
                </span>
              </div>
            </div>

            <div className="flex gap-4">
              <button 
                disabled={!selectedVariant || stockQuantity === 0}
                className="flex-1 bg-red-600 text-white py-3 rounded-full font-semibold hover:bg-red-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Thêm vào giỏ
              </button>
              <button 
                disabled={!selectedVariant || stockQuantity === 0}
                className="flex-1 border border-red-600 text-red-600 py-3 rounded-full font-semibold hover:bg-red-50 transition disabled:border-gray-300 disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                Mua ngay
              </button>
            </div>
            {(!selectedColor || !selectedSize) && (
              <p className="text-sm text-red-600">Vui lòng chọn màu sắc và kích thước</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

