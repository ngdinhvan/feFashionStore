'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Staff {
  id: number;
  email: string;
  password: string;
  name: string;
  role: 'Nhân viên bán' | 'Kho' | 'Shipper';
  status: 'active' | 'locked';
}

// Mock data - trong thực tế sẽ lấy từ database
const staffDatabase: Staff[] = [
  {
    id: 1,
    email: 'nvana@yody.vn',
    password: '123456',
    name: 'Nguyễn Văn A',
    role: 'Nhân viên bán',
    status: 'active',
  },
  {
    id: 2,
    email: 'ttb@yody.vn',
    password: '123456',
    name: 'Trần Thị B',
    role: 'Shipper',
    status: 'active',
  },
  {
    id: 3,
    email: 'khoc@yody.vn',
    password: '123456',
    name: 'Lê Văn Kho',
    role: 'Kho',
    status: 'active',
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const staff = staffDatabase.find(
      (s) => s.email === email && s.password === password && s.status === 'active'
    );

    if (!staff) {
      setError('Email hoặc mật khẩu không đúng, hoặc tài khoản đã bị khóa');
      return;
    }

    // Lưu thông tin đăng nhập vào localStorage
    localStorage.setItem('staff', JSON.stringify(staff));
    localStorage.setItem('staffRole', staff.role);

    // Chuyển hướng đến dashboard tương ứng dựa trên role
    if (staff.role === 'Nhân viên bán') {
      router.push('/staff/dashboard');
    } else if (staff.role === 'Kho') {
      router.push('/warehouse/dashboard');
    } else if (staff.role === 'Shipper') {
      router.push('/shipper/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-red-600 mb-2">YODY</h1>
          <h2 className="text-xl font-semibold text-gray-800">Đăng Nhập Nhân Viên</h2>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          {/* Email Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              placeholder="nhập email của bạn"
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
              placeholder="nhập mật khẩu"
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
            className="w-full py-3 rounded-lg font-semibold transition-colors bg-red-600 text-white hover:bg-red-700"
          >
            Đăng Nhập
          </button>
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

