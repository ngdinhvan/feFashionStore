'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';

interface ProductDetail {
  ma_SanPham: string;
  ten_SanPham: string;
  ma_DanhMuc: string;
  mo_Ta: string;
  gia: number;
  gia_Giam: number | null;
  so_Luong: number;
  mau_Sac: string;
  kich_Thuoc: string;
  trang_Thai: boolean;
  danhMuc?: {
    ma_DanhMuc: string;
    ten_DanhMuc: string;
    ma_DanhMucCha: string | null;
    trang_Thai: boolean;
  };
  hinhAnhSanPhams?: Array<{ ma_HinhAnh: number; duongDan: string }>;
}

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const productId = params?.id;

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    if (!productId) return;

    const fetchProduct = async () => {
      setIsLoading(true);
      setError('');
      try {
        const response = await fetch(`https://localhost:7064/api/SanPham/${productId}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.message || 'Không thể tải thông tin sản phẩm.');
        }

        setProduct(data);
        if (data?.hinhAnhSanPhams?.length) {
          setSelectedImage(data.hinhAnhSanPhams[0].duongDan);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Đã xảy ra lỗi.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  const displayPrice = useMemo(() => product?.gia_Giam ?? product?.gia ?? 0, [product]);
  const originalPrice = useMemo(() => (product?.gia_Giam ? product.gia : null), [product]);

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

            {product.hinhAnhSanPhams && product.hinhAnhSanPhams.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {product.hinhAnhSanPhams.map((image) => (
                  <button
                      key={image.ma_HinhAnh}
                      onClick={() => setSelectedImage(image.duongDan)}
                    className={`relative w-24 h-24 rounded-xl border overflow-hidden ${
                      selectedImage === image.duongDan ? 'border-red-500' : 'border-gray-200'
                    }`}
                  >
                    <Image
                      src={image.duongDan}
                      alt={`${product.ten_SanPham} - ${image.ma_HinhAnh}`}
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
              {originalPrice && (
                <span className="text-lg text-gray-400 line-through">
                  {formatPrice(originalPrice)}
                </span>
              )}
            </div>

            <p className="text-gray-600 leading-relaxed">{product.mo_Ta}</p>

            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-gray-500 w-24">Màu sắc:</span>
                <span className="font-medium text-gray-800">{product.mau_Sac}</span>
              </div>
              <div className="flex items-start gap-4">
                <span className="text-gray-500 w-24">Kích thước:</span>
                <div className="flex flex-wrap gap-2">
                  {product.kich_Thuoc.split(',').map((size) => (
                    <span
                      key={size.trim()}
                      className="px-4 py-2 rounded-full border border-gray-200 text-sm font-medium"
                    >
                      {size.trim()}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-gray-500 w-24">Tồn kho:</span>
                <span className="font-semibold text-gray-900">{product.so_Luong} sản phẩm</span>
              </div>
            </div>

            <div className="flex gap-4">
              <button className="flex-1 bg-red-600 text-white py-3 rounded-full font-semibold hover:bg-red-700 transition">
                Thêm vào giỏ
              </button>
              <button className="flex-1 border border-red-600 text-red-600 py-3 rounded-full font-semibold hover:bg-red-50 transition">
                Mua ngay
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

