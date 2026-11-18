import { UserRole } from '../core/models/user.model';

export interface NavItem {
  label: string;
  icon: string;
  route: string;
  roles?: UserRole[];
  permission?: string;
  badge?: string;
  children?: NavItem[];
}

export const NAVIGATION_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    icon: 'dashboard',
    route: '/dashboard'
  },
  {
    label: 'Admissions',
    icon: 'how_to_reg',
    route: '/admissions',
    roles: ['ROLE_ADMIN', 'ROLE_PRINCIPAL', 'ROLE_RECEPTIONIST'],
    permission: 'ADMISSION_CREATE'
  },
  {
    label: 'Students',
    icon: 'people',
    route: '/students',
    roles: ['ROLE_ADMIN', 'ROLE_PRINCIPAL', 'ROLE_TEACHER', 'ROLE_ACCOUNTANT', 'ROLE_RECEPTIONIST'],
    permission: 'STUDENT_READ'
  },
  {
    label: 'Staff Directory',
    icon: 'badge',
    route: '/staff',
    roles: ['ROLE_ADMIN', 'ROLE_PRINCIPAL'],
    permission: 'STAFF_READ'
  },
  {
    label: 'Academics',
    icon: 'school',
    route: '/academics',
    roles: ['ROLE_ADMIN', 'ROLE_PRINCIPAL'],
    permission: 'SCHOOL_CONFIG'
  },
  {
    label: 'Attendance',
    icon: 'event_available',
    route: '/attendance',
    roles: ['ROLE_ADMIN', 'ROLE_PRINCIPAL', 'ROLE_TEACHER', 'ROLE_PARENT', 'ROLE_STUDENT']
  },
  {
    label: 'Fees & Collections',
    icon: 'account_balance_wallet',
    route: '/fees',
    roles: ['ROLE_ADMIN', 'ROLE_ACCOUNTANT', 'ROLE_PARENT'],
    permission: 'FEE_READ'
  },
  {
    label: 'Examinations',
    icon: 'assignment',
    route: '/examinations',
    roles: ['ROLE_ADMIN', 'ROLE_PRINCIPAL', 'ROLE_TEACHER', 'ROLE_PARENT', 'ROLE_STUDENT']
  },
  {
    label: 'Timetable',
    icon: 'schedule',
    route: '/timetable'
  },
  {
    label: 'Homework',
    icon: 'menu_book',
    route: '/homework'
  },
  {
    label: 'Notices',
    icon: 'campaign',
    route: '/notices'
  },
  {
    label: 'Library',
    icon: 'local_library',
    route: '/library',
    roles: ['ROLE_ADMIN', 'ROLE_PRINCIPAL', 'ROLE_LIBRARIAN', 'ROLE_TEACHER', 'ROLE_STUDENT']
  },
  {
    label: 'Transport',
    icon: 'directions_bus',
    route: '/transport',
    roles: ['ROLE_ADMIN', 'ROLE_PRINCIPAL']
  },
  {
    label: 'Reports',
    icon: 'analytics',
    route: '/reports',
    roles: ['ROLE_ADMIN', 'ROLE_PRINCIPAL', 'ROLE_ACCOUNTANT']
  },
  {
    label: 'User Management',
    icon: 'manage_accounts',
    route: '/users',
    roles: ['ROLE_ADMIN'],
    permission: 'USER_READ'
  },
  {
    label: 'School Settings',
    icon: 'settings',
    route: '/settings',
    roles: ['ROLE_ADMIN'],
    permission: 'SCHOOL_CONFIG'
  },
  {
    label: 'Audit Log',
    icon: 'history',
    route: '/audit',
    roles: ['ROLE_ADMIN'],
    permission: 'AUDIT_READ'
  }
];
