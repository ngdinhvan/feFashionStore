'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!userName.trim()) {
      setError('Tên đăng nhập không được để trống');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('https://localhost:7064/api/Auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ten_DangNhap: userName.trim(),
          mat_Khau: password,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        let message = 'Đăng nhập thất bại, vui lòng thử lại.';
        if (data?.message) {
          message = data.message;
        }
        throw new Error(message);
      }

      if (data?.token) {
        localStorage.setItem('authToken', data.token);
      }

      if (data?.user) {
        localStorage.setItem('authUser', JSON.stringify(data.user));
      }

      if (data?.message) {
        localStorage.setItem('authMessage', data.message);
      }

      const targetPath = data?.user?.trang || '/';
      router.push(targetPath);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra, vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-red-50 to-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-red-600 mb-2">YODY</h1>
          <h2 className="text-xl font-semibold text-gray-800">Đăng Nhập Tài Khoản </h2>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          {/* Username Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tên Đăng Nhập
            </label>
            <input
              type="text"
              value={userName}
              onChange={(e) => {
                setUserName(e.target.value);
                setError('');
              }}
              placeholder="Nhập tên đăng nhập"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              required
            />
          </div>

          {/* Password Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mật Khẩu
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              required
            />
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-xs text-blue-800">
              💡 Hệ thống sẽ tự động nhận diện vai trò của bạn dựa trên tài khoản đăng nhập
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3 rounded-lg font-semibold transition-colors bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Đang xử lý...' : 'Đăng Nhập'}
          </button>

          {/* Register CTA */}
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-2">Chưa có tài khoản?</p>
            <Link
              href="/register"
              className="inline-flex justify-center w-full py-3 rounded-lg font-semibold border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
            >
              Đăng ký tài khoản
            </Link>
          </div>
        </form>

        <div className="mt-6 text-center">
          <Link href="/" className="text-sm text-gray-600 hover:text-red-600">
            ← Về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}

