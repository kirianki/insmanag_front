'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Home, Users, FileText, Briefcase, HandCoins, Building, Settings, ShieldCheck, UserCog, BarChart2, LucideIcon 
} from 'lucide-react';
import { cn, getUserRoles, Role } from '@/lib/utils'; // <-- CORRECTED IMPORT
import { useAuth } from '@/lib/auth';

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  roles: Role[];
};

// A complete list of all possible navigation links in the application
const ALL_NAV_ITEMS: NavItem[] = [
  // ... (no changes to this array)
  { href: '/dashboard', label: 'Dashboard', icon: Home, roles: ['Agent', 'Branch Manager', 'Agency Admin'] },
  { href: '/customers', label: 'Customers', icon: Users, roles: ['Agent', 'Branch Manager', 'Agency Admin'] },
  { href: '/policies', label: 'Policies', icon: FileText, roles: ['Agent', 'Branch Manager', 'Agency Admin'] },
  { href: '/leads', label: 'Leads', icon: Briefcase, roles: ['Agent', 'Branch Manager', 'Agency Admin'] },
  { href: '/claims', label: 'Claims', icon: ShieldCheck, roles: ['Branch Manager', 'Agency Admin'] },
  { href: '/commissions', label: 'Commissions', icon: HandCoins, roles: ['Agent', 'Branch Manager', 'Agency Admin'] },
  { href: '/reports', label: 'Reports', icon: BarChart2, roles: ['Branch Manager', 'Agency Admin'] },
  { href: '/admin/users', label: 'Staff Management', icon: UserCog, roles: ['Agency Admin'] },
  { href: '/admin/agency', label: 'Agency Settings', icon: Building, roles: ['Agency Admin'] },
  { href: '/admin/system', label: 'System', icon: Settings, roles: ['Agency Admin'] },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  
  const userRoles = getUserRoles(user);

  const visibleNavItems = ALL_NAV_ITEMS.filter(item => 
    item.roles.some(requiredRole => userRoles.includes(requiredRole))
  );

  // ... (rest of the component is unchanged)
  return (
    <aside className="hidden w-64 flex-shrink-0 bg-gray-900 text-gray-300 lg:flex lg:flex-col">
      <div className="h-16 flex items-center justify-center text-2xl font-semibold text-white tracking-wider border-b border-gray-800">
        Agency OS
      </div>
      <nav className="flex-1 px-4 py-6 space-y-2">
        {visibleNavItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center px-4 py-2.5 rounded-lg transition-colors duration-200',
                'hover:bg-gray-800 hover:text-white',
                isActive
                  ? 'bg-gray-950 text-white font-semibold'
                  : 'text-gray-400 font-medium'
              )}
            >
              <item.icon className="h-5 w-5 mr-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="px-6 py-4 border-t border-gray-800">
        <p className="text-xs text-gray-500">© {new Date().getFullYear()} Insurance Co.</p>
      </div>
    </aside>
  );
}