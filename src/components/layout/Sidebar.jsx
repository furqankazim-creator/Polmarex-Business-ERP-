import React from 'react';
import {
  LayoutDashboard,
  ClipboardCheck,
  Bot,
  Target,
  Users,
  UserCheck,
  ShoppingCart,
  Package,
  Boxes,
  TrendingUp,
  Receipt,
  BarChart3,
  Bell,
  Share2,
  Settings,
  X
} from 'lucide-react';
import { awaitsApproval } from '../../utils/dailyWork';
import { useApp } from '../../context/AppContext';

export const NAVIGATION_GROUPS = [
  {
    label: 'OVERVIEW',
    items: [
      { label: 'Today', path: '/', icon: LayoutDashboard },
      { label: 'Performance', path: '/overview', icon: BarChart3 },
      { label: 'Approvals', path: '/approvals', icon: ClipboardCheck, badgeKey: 'pendingApprovals' },
    ],
  },
  {
    label: 'GROWTH',
    items: [
      { label: 'Enquiries', path: '/leads', icon: Target },
      { label: 'Customers', path: '/customers', icon: Users },
      { label: 'Sales Representatives', path: '/representatives', icon: UserCheck },
    ],
  },
  {
    label: 'OPERATIONS',
    items: [
      { label: 'Sales & Orders', path: '/orders', icon: ShoppingCart },
      { label: 'Brands & Products', path: '/products', icon: Package },
      { label: 'Inventory', path: '/inventory', icon: Boxes },
      { label: 'Demand Forecasting', path: '/forecasting', icon: TrendingUp },
    ],
  },
  {
    label: 'FINANCE',
    items: [
      { label: 'Receivables & Invoices', path: '/receivables', icon: Receipt },
      { label: 'Reports & Analytics', path: '/reports', icon: BarChart3 },
    ],
  },
  {
    label: 'SYSTEM',
    items: [
      { label: 'Notifications', path: '/notifications', icon: Bell, badgeKey: 'unreadAlerts' },
      { label: 'Automation', path: '/ai-agents', icon: Bot },
      { label: 'Integrations', path: '/integrations', icon: Share2 },
      { label: 'Settings & Users', path: '/settings', icon: Settings },
    ],
  },
];

export default function Sidebar({ isOpen, onClose }) {
  const { currentRoute, navigate, entities, company } = useApp();

  const pendingApprovals = (entities.Task || []).filter((task) => awaitsApproval(task, company)).length;
  const unreadAlerts = entities.Notification?.filter((n) => !n.read)?.length || 0;

  const handleNav = (path) => {
    navigate(path);
    if (onClose) onClose();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar aside */}
      <aside
        className={`erp-sidebar fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r transition-all duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="erp-sidebar-brand">
          <button type="button" aria-label="Premier Polmarex home" onClick={() => handleNav('/')}>
            <img src="/premier-polmarex-emblem.png" alt="" />
            <span>Premier<strong>Polmarex</strong></span>
          </button>
          <button
            aria-label="Close"
            onClick={onClose}
            className="erp-sidebar-close lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Navigation Groups */}
        <div className="erp-sidebar-scroll flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {NAVIGATION_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="erp-sidebar-group">
                {group.label}
              </p>
              <nav aria-label={group.label} className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentRoute === item.path || (item.path !== '/' && currentRoute.startsWith(item.path + '/'));
                  const badgeCount =
                    item.badgeKey === 'pendingApprovals'
                      ? pendingApprovals
                      : item.badgeKey === 'unreadAlerts'
                      ? unreadAlerts
                      : 0;

                  return (
                    <button
                      key={item.path}
                      onClick={() => handleNav(item.path)}
                      aria-current={isActive ? 'page' : undefined}
                      className="erp-nav-button"
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.label}</span>
                      </span>

                      {badgeCount > 0 && (
                        <span
                          className="erp-nav-count"
                        >
                          {badgeCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>
      </aside>
    </>
  );
}

