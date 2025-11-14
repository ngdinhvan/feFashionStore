'use client';

import { useEffect, useState } from 'react';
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

  const staffMenuItems = [
    { name: 'Dashboard', href: '/staff/dashboard', icon: '📊' },
    { name: 'Đơn Hàng', href: '/staff/orders', icon: '📦' },
    { name: 'Khách Hàng', href: '/staff/customers', icon: '👥' },
  ];

  const warehouseMenuItems = [
    { name: 'Dashboard', href: '/warehouse/dashboard', icon: '📊' },
    { name: 'Đơn Hàng', href: '/warehouse/orders', icon: '📦' },
    { name: 'Quản Lý Sản Phẩm', href: '/warehouse/products', icon: '📋' },
  ];

  const shipperMenuItems = [
    { name: 'Dashboard', href: '/shipper/dashboard', icon: '📊' },
    { name: 'Đơn Hàng', href: '/shipper/orders', icon: '📦' },
  ];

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
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white flex flex-col">
        <div className="p-4">
          <h1 className={`text-xl font-bold ${roleColorClass}`}>YODY</h1>
          <p className="text-sm text-gray-400 mt-1">{currentRole}</p>
        </div>

        <nav className="flex-1 overflow-y-auto">
          {/* Nhân Viên Bán Section */}
          <div className="p-4">
            <h3 className="text-xs font-semibold text-gray-400 uppercase mb-2 px-3">
              Nhân Viên Bán
            </h3>
            <ul className="space-y-2">
              {staffMenuItems.map((item) => {
                const isActive = pathname === item.href;
                const isOwnRole = currentRole === 'Nhân viên bán';
                const canAccess = isOwnRole;

                return (
                  <li key={item.href}>
                    {canAccess ? (
                      <Link
                        href={item.href}
                        className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                          isActive
                            ? 'bg-red-600 text-white'
                            : 'text-gray-300 hover:bg-gray-800'
                        }`}
                      >
                        <span className="text-xl">{item.icon}</span>
                        <span>{item.name}</span>
                      </Link>
                    ) : (
                      <div
                        className="flex items-center space-x-3 p-3 rounded-lg opacity-40 cursor-not-allowed"
                        title={`Không có quyền truy cập - Chỉ dành cho Nhân viên bán`}
                      >
                        <span className="text-xl">{item.icon}</span>
                        <span className="text-gray-400">{item.name}</span>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Kho Section */}
          <div className="p-4">
            <h3 className="text-xs font-semibold text-gray-400 uppercase mb-2 px-3">
              Kho
            </h3>
            <ul className="space-y-2">
              {warehouseMenuItems.map((item) => {
                const isActive = pathname === item.href;
                const isOwnRole = currentRole === 'Kho';
                const canAccess = isOwnRole;

                return (
                  <li key={item.href}>
                    {canAccess ? (
                      <Link
                        href={item.href}
                        className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                          isActive
                            ? 'bg-purple-600 text-white'
                            : 'text-gray-300 hover:bg-gray-800'
                        }`}
                      >
                        <span className="text-xl">{item.icon}</span>
                        <span>{item.name}</span>
                      </Link>
                    ) : (
                      <div
                        className="flex items-center space-x-3 p-3 rounded-lg opacity-40 cursor-not-allowed"
                        title={`Không có quyền truy cập - Chỉ dành cho Kho`}
                      >
                        <span className="text-xl">{item.icon}</span>
                        <span className="text-gray-400">{item.name}</span>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Shipper Section */}
          <div className="p-4">
            <h3 className="text-xs font-semibold text-gray-400 uppercase mb-2 px-3">
              Shipper
            </h3>
            <ul className="space-y-2">
              {shipperMenuItems.map((item) => {
                const isActive = pathname === item.href;
                const isOwnRole = currentRole === 'Shipper';
                const canAccess = isOwnRole;

                return (
                  <li key={item.href}>
                    {canAccess ? (
                      <Link
                        href={item.href}
                        className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                          isActive
                            ? 'bg-orange-600 text-white'
                            : 'text-gray-300 hover:bg-gray-800'
                        }`}
                      >
                        <span className="text-xl">{item.icon}</span>
                        <span>{item.name}</span>
                      </Link>
                    ) : (
                      <div
                        className="flex items-center space-x-3 p-3 rounded-lg opacity-40 cursor-not-allowed"
                        title={`Không có quyền truy cập - Chỉ dành cho Shipper`}
                      >
                        <span className="text-xl">{item.icon}</span>
                        <span className="text-gray-400">{item.name}</span>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        <div className="p-4 border-t border-gray-800">
          <div className="mb-4">
            <p className="text-sm font-medium">{employee.name}</p>
            <p className="text-xs text-gray-400">{employee.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-700"
          >
            Đăng Xuất
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow-sm p-4">
          <h2 className="text-2xl font-semibold text-gray-800">Khu Vực {currentRole}</h2>
        </header>
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}

