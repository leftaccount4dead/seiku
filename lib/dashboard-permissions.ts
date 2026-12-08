export const DASHBOARD_PERMISSIONS = [
  'overview.read',
  'servers.read',
  'blacklist.manage',
  'premium.manage',
  'commands.manage',
  'announcements.manage',
  'audit.read',
  'bot.manage',
] as const

export type DashboardPermission = (typeof DASHBOARD_PERMISSIONS)[number]

export const permissionLabels: Record<DashboardPermission, string> = {
  'overview.read': 'View overview',
  'servers.read': 'View servers',
  'blacklist.manage': 'Manage blacklist',
  'premium.manage': 'Manage premium',
  'commands.manage': 'Manage commands',
  'announcements.manage': 'Manage announcements',
  'audit.read': 'View audit log',
  'bot.manage': 'Manage bot controls',
}
