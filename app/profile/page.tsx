'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface CustomerProfile {
  maKhachHang: number;
  hoTen: string | null;
  soDienThoai: string | null;
  diaChi: string | null;
  hinhAnh: string | null;
  taiKhoan: {
    maTaiKhoan: number;
    tenDangNhap: string;
    email: string;
    vaiTro: string;
  };
}

export default function ProfilePage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  const getCustomerId = () => {
    if (typeof window === 'undefined') return null;
    try {
      const authUser = localStorage.getItem('authUser');
      if (!authUser) return null;
      const user = JSON.parse(authUser);
      return user.maKhachHang || user.ma_KhachHang || user.ma_TaiKhoan || null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
    if (!token) {
      router.push('/login');
      return;
    }
    setIsAuthenticated(true);

    const customerId = getCustomerId();
    if (!customerId) {
      setError('Không tìm thấy thông tin khách hàng.');
      setIsLoading(false);
      return;
    }

    const fetchProfile = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(`https://localhost:7064/api/KhachHang/${customerId}`);
        const data = await response.json();

        if (!response.ok || data?.success === false) {
          throw new Error(data?.message || 'Không thể tải thông tin khách hàng');
        }

        setProfile(data?.data || data);

        const info = data?.data || data;
        setFullName(info?.hoTen || '');
        setPhone(info?.soDienThoai || '');
        setAddress(info?.diaChi || '');
        setAvatarUrl(info?.hinhAnh || '');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Đã xảy ra lỗi khi tải thông tin');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const customerId = getCustomerId();
    if (!customerId) {
      setError('Không tìm thấy thông tin khách hàng.');
      return;
    }

    setIsUpdating(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch(`https://localhost:7064/api/KhachHang/${customerId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          // include both naming conventions to match API expectations
          maTaiKhoan: profile?.taiKhoan?.maTaiKhoan ?? customerId,
          ma_TaiKhoan: profile?.taiKhoan?.maTaiKhoan ?? customerId,
          hoTen: fullName,
          ho_Ten: fullName,
          soDienThoai: phone,
          so_Dien_Thoai: phone,
          diaChi: address,
          dia_Chi: address,
          hinhAnh: avatarUrl,
          hinh_Anh: avatarUrl,
        }),
      });

      const data = await response.json();
      if (!response.ok || data?.success === false) {
        throw new Error(data?.message || 'Không thể cập nhật thông tin');
      }

      setSuccessMessage(data?.message || 'Cập nhật thông tin thành công');
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              hoTen: fullName || null,
              soDienThoai: phone || null,
              diaChi: address || null,
              hinhAnh: avatarUrl || null,
            }
          : prev
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đã xảy ra lỗi khi cập nhật');
    } finally {
      setIsUpdating(false);
      setTimeout(() => setSuccessMessage(null), 4000);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin h-12 w-12 border-4 border-gray-200 border-t-red-500 rounded-full mx-auto" />
          <p className="text-gray-500">Đang tải thông tin khách hàng...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-red-600">
            YODY
          </Link>
          <Link href="/orders" className="text-gray-600 hover:text-red-600">
            Đơn hàng của tôi
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
        <div>
          <p className="text-sm uppercase tracking-wide text-gray-500">Tài khoản của bạn</p>
          <h1 className="text-3xl font-bold text-gray-900">Thông tin cá nhân</h1>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            {successMessage}
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
            <div className="w-32 h-32 rounded-full bg-gray-100 flex items-center justify-center text-4xl text-gray-400 overflow-hidden">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatarUrl} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                (fullName?.[0] || profile?.taiKhoan?.tenDangNhap?.[0] || '🙂').toUpperCase()
              )}
            </div>
            <div className="text-center sm:text-left space-y-1">
              <p className="text-sm text-gray-500">Tên đăng nhập</p>
              <p className="text-lg font-semibold text-gray-900">{profile?.taiKhoan?.tenDangNhap}</p>
              <p className="text-sm text-gray-500">Email: {profile?.taiKhoan?.email}</p>
              <p className="text-sm text-gray-500">Vai trò: {profile?.taiKhoan?.vaiTro}</p>
            </div>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Họ và tên</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nhập họ tên"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Số điện thoại</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Nhập số điện thoại"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Địa chỉ</label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Nhập địa chỉ của bạn"
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Ảnh đại diện (URL)</label>
              <input
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Dán link ảnh để cập nhật avatar, hoặc để trống nếu không có.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4">
              <Link
                href="/"
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
              >
                Quay lại trang chủ
              </Link>
              <button
                type="submit"
                disabled={isUpdating}
                className="px-6 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isUpdating ? 'Đang lưu...' : 'Lưu thông tin'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}


