'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

export default function OrderSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [countdown, setCountdown] = useState(60);

  const orderCode = searchParams.get('maDonHang');
  const rawTotal = searchParams.get('tongThanhToan');
  const paymentMethod = searchParams.get('paymentMethod') || 'Thanh toán';

  const formattedTotal = useMemo(() => {
    if (!rawTotal) return null;
    const amount = Number(rawTotal);
    if (Number.isNaN(amount)) return null;
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  }, [rawTotal]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          router.push('/orders');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-lg max-w-2xl w-full p-8 text-center space-y-6">
        <div className="w-20 h-20 mx-auto rounded-full bg-green-100 text-green-600 flex items-center justify-center text-4xl">
          ✓
        </div>
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-wide text-green-600 font-semibold">
            {paymentMethod === 'COD' ? 'Đặt hàng COD thành công' : 'Thanh toán thành công'}
          </p>
          <h1 className="text-3xl font-bold text-gray-900">Cảm ơn bạn đã mua sắm!</h1>
          <p className="text-gray-600">
            Chúng tôi đã nhận được đơn hàng của bạn. Bạn có thể theo dõi trạng thái đơn hàng trong trang
            quản lý đơn hàng.
          </p>
        </div>

        <div className="bg-gray-50 rounded-xl p-6 text-left space-y-4">
          {orderCode && (
            <div className="flex items-center justify-between text-gray-700">
              <span className="font-medium">Mã đơn hàng</span>
              <span className="font-semibold text-gray-900">{orderCode}</span>
            </div>
          )}
          {formattedTotal && (
            <div className="flex items-center justify-between text-gray-700">
              <span className="font-medium">Tổng thanh toán</span>
              <span className="text-xl font-bold text-red-600">{formattedTotal}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-gray-700">
            <span className="font-medium">Phương thức</span>
            <span className="font-semibold text-gray-900">
              {paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng (COD)' : 'Thanh toán VNPAY'}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-gray-500 text-sm">
            Tự động chuyển hướng đến trang đơn hàng trong{' '}
            <span className="text-gray-900 font-semibold">{countdown}s</span>.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => router.push('/orders')}
              className="flex-1 py-3 bg-red-600 text-white rounded-full font-semibold hover:bg-red-700 transition"
            >
              Đi đến trang đơn hàng
            </button>
            <Link
              href="/"
              className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-full font-semibold hover:bg-gray-50 transition text-center"
            >
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}


