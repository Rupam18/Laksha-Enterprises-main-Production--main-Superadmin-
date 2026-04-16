import { 
  LayoutDashboard, 
  Building2, 
  Users, 
  BarChart3, 
  CreditCard, 
  IndianRupee, 
  Settings, 
  FileText,
  Activity,
  CheckCircle2,
  XCircle,
  UserCheck,
  UserPlus,
  TrendingUp,
  LineChart,
  PieChart,
  Wallet,
  ShieldCheck,
  Terminal,
  User,
  Clock
} from 'lucide-react';

export const NAVIGATION_CONFIG = [
  {
    title: 'Dashboard',
    items: [
      { path: '/dashboard', label: 'Overview', icon: LayoutDashboard }
    ]
  },
  {
    title: 'Companies',
    items: [
      { 
        path: '/companies', 
        label: 'All Companies', 
        icon: Building2,
        children: [
          { path: '/companies', label: 'List View' },
          { path: '/companies/active', label: 'Active', icon: CheckCircle2 },
          { path: '/companies/inactive', label: 'Inactive', icon: XCircle }
        ]
      }
    ]
  },
  {
    title: 'Users',
    items: [
      { 
        path: '/users', 
        label: 'All Users', 
        icon: Users,
        children: [
          { path: '/users', label: 'List View' },
          { path: '/users/admin', label: 'Admin Users', icon: UserCheck },
          { path: '/users/staff', label: 'Staff Users', icon: UserPlus }
        ]
      }
    ]
  },
  {
    title: 'Analytics',
    items: [
      { 
        label: 'Reports', 
        icon: BarChart3,
        children: [
          { path: '/analytics/revenue', label: 'Revenue Analytics', icon: LineChart },
          { path: '/analytics/growth', label: 'Growth Analytics', icon: TrendingUp },
          { path: '/analytics/usage', label: 'Usage Metrics', icon: Activity }
        ]
      }
    ]
  },
  {
    title: 'Subscriptions',
    items: [
      { 
        label: 'Management', 
        icon: CreditCard,
        children: [
          { path: '/subscriptions', label: 'Plans', icon: FileText },
          { path: '/subscriptions/active', label: 'Active Subscriptions', icon: CheckCircle2 },
          { path: '/subscriptions/expired', label: 'Expired Subscriptions', icon: Clock }
        ]
      }
    ]
  },
  {
    title: 'Financials',
    items: [
      { 
        label: 'Global View', 
        icon: IndianRupee,
        children: [
          { path: '/financials/sales', label: 'Sales Overview', icon: PieChart },
          { path: '/financials/expenses', label: 'Expenses', icon: Wallet },
          { path: '/financials/profit', label: 'Profit Analysis', icon: IndianRupee }
        ]
      }
    ]
  },
  {
    title: 'System',
    items: [
      { 
        label: 'Logs', 
        icon: FileText,
        children: [
          { path: '/system/activity-logs', label: 'Activity Logs', icon: Activity },
          { path: '/system/audit-logs', label: 'Audit Logs', icon: ShieldCheck },
          { path: '/system/api-logs', label: 'API Logs', icon: Terminal }
        ]
      }
    ]
  },
  {
    title: 'Settings',
    items: [
      { path: '/settings/profile', label: 'Profile', icon: User },
      { path: '/settings/platform', label: 'Platform Settings', icon: Settings }
    ]
  }
];
