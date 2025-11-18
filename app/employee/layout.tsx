'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

export default function EmployeeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [employee, setEmployee] = useState<any>(null);

  useEffect(() => {
    const staffData = localStorage.getItem('staff');
    const staffRole = localStorage.getItem('staffRole');

    if (!staffData) {
      router.push('/login');
      return;
    }

    const staff = JSON.parse(staffData);
    
    // Chỉ cho phép các role: Nhân viên bán, Kho, Shipper
    if (!['Nhân viên bán', 'Kho', 'Shipper'].includes(staffRole || '')) {
      router.push('/login');
      return;
    }

    setEmployee(staff);
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('staff');
    localStorage.removeItem('staffRole');
    router.push('/login');
  };

  const menuSections = useMemo(
    () => [
      {
        title: 'Nhân viên bán',
        role: 'Nhân viên bán',
        accent: {
          badge: 'bg-red-500/10 border-red-500/30 text-red-200',
          active: 'bg-linear-to-r from-red-500 to-rose-500 shadow-lg shadow-red-500/30 text-white',
          accentText: 'text-red-300',
        },
        items: [
          { name: 'Dashboard', href: '/staff/dashboard', icon: '📊' },
          { name: 'Đơn Hàng', href: '/staff/orders', icon: '📦' },
          { name: 'Khách Hàng', href: '/staff/customers', icon: '👥' },
        ],
      },
      {
        title: 'Kho',
        role: 'Kho',
        accent: {
          badge: 'bg-purple-500/10 border-purple-500/30 text-purple-200',
          active: 'bg-linear-to-r from-purple-500 to-fuchsia-500 shadow-lg shadow-purple-500/30 text-white',
          accentText: 'text-purple-200',
        },
        items: [
          { name: 'Dashboard', href: '/warehouse/dashboard', icon: '📊' },
          { name: 'Đơn Hàng', href: '/warehouse/orders', icon: '📦' },
          { name: 'Quản Lý Sản Phẩm', href: '/warehouse/products', icon: '📋' },
        ],
      },
      {
        title: 'Shipper',
        role: 'Shipper',
        accent: {
          badge: 'bg-orange-500/10 border-orange-500/30 text-orange-200',
          active: 'bg-linear-to-r from-orange-500 to-amber-500 shadow-lg shadow-orange-500/30 text-white',
          accentText: 'text-orange-200',
        },
        items: [
          { name: 'Dashboard', href: '/shipper/dashboard', icon: '📊' },
          { name: 'Đơn Hàng', href: '/shipper/orders', icon: '📦' },
        ],
      },
    ],
    []
  );

  if (!employee) {
    return null;
  }

  const currentRole = employee.role;
  const getRoleColorClass = (role: string) => {
    switch (role) {
      case 'Nhân viên bán':
        return 'text-red-500';
      case 'Kho':
        return 'text-purple-500';
      case 'Shipper':
        return 'text-orange-500';
      default:
        return 'text-gray-500';
    }
  };

  const roleColorClass = getRoleColorClass(currentRole);

  return (
    <div className="flex min-h-screen bg-slate-100 text-gray-900">
      {/* Sidebar */}
      <aside className="w-72 bg-slate-950 text-white flex flex-col border-r border-white/5">
        <div className="p-5 border-b border-white/5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold tracking-wide">YODY</p>
              <p className={`text-xs uppercase tracking-[0.3em] mt-1 ${roleColorClass}`}>
                Workforce Portal
              </p>
            </div>
            <div className="h-10 w-10 rounded-full bg-white/10 flex items-center justify-center text-lg">
              {employee.name
                .split(' ')
                .map((part: string) => part.charAt(0))
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
          </div>
          <div className="mt-4 rounded-2xl border border-white/10 bg-linear-to-r from-white/5 to-white/20 p-4">
            <p className="text-sm text-gray-300">{employee.name}</p>
            <p className="text-xs text-gray-500">{employee.email}</p>
            <span className={`inline-flex items-center px-3 py-1 mt-3 text-xs font-semibold rounded-full border ${roleColorClass}`}>
              {currentRole}
            </span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
          {menuSections.map((section) => {
            const canAccess = currentRole === section.role;

            return (
              <div key={section.role} className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`text-xs uppercase tracking-widest text-gray-500 ${canAccess ? 'opacity-100' : 'opacity-60'}`}>
                    {section.title}
                  </span>
                  <span
                    className={`text-xs px-2 py-1 rounded-full border ${section.accent.badge} ${
                      canAccess ? 'opacity-100' : 'opacity-50'
                    }`}
                  >
                    {canAccess ? 'Đang hoạt động' : 'Khoá'}
                  </span>
                </div>
                <ul className="space-y-2">
                  {section.items.map((item) => {
                    const isActive = pathname === item.href;

                    if (!canAccess) {
                      return (
                        <li key={item.href}>
                          <div
                            className="flex items-center space-x-3 rounded-xl border border-white/5 px-4 py-3 text-sm text-gray-500/70 bg-white/5 cursor-not-allowed"
                            title={`Không có quyền truy cập - Chỉ dành cho ${section.title}`}
                          >
                            <span>{item.icon}</span>
                            <span>{item.name}</span>
                          </div>
                        </li>
                      );
                    }

                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className={`flex items-center space-x-3 rounded-xl border px-4 py-3 text-sm transition shadow-sm ${
                            isActive
                              ? section.accent.active
                              : 'border-white/5 text-gray-300 hover:border-white/20 hover:bg-white/5'
                          }`}
                        >
                          <span>{item.icon}</span>
                          <div className="flex-1">
                            <p className="font-medium">{item.name}</p>
                            <p className="text-xs text-white/60">Truy cập nhanh</p>
                          </div>
                          {isActive && (
                            <span className="text-xs uppercase tracking-widest">LIVE</span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        <div className="p-5 border-t border-white/5 space-y-3">
          <div className="text-xs text-gray-400">Phiên đăng nhập đang hoạt động</div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-white/10 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            <span>Đăng Xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col bg-slate-50">
        <header className="bg-white/90 backdrop-blur border-b border-slate-100 px-8 py-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Khu vực quản trị</p>
              <h2 className="text-2xl font-semibold text-slate-800">Vai trò: {currentRole}</h2>
            </div>
            <div className="text-right text-xs text-slate-400">
              Phiên bắt đầu
              <p className="font-semibold text-slate-600">
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-8">{children}</main>
      </div>
    </div>
  );
}

