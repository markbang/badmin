import type { DashboardResponse } from '@repo/contracts'
import type { RoleRepository, UserRepository } from '@/domain/repositories'
import type { AppLocale } from '@/lib/i18n'
import { translate } from '@/lib/i18n'

interface DashboardServiceOptions {
  userRepository: UserRepository
  roleRepository: RoleRepository
}

export function createDashboardService(options: DashboardServiceOptions) {
  return {
    async getSummary(locale: AppLocale): Promise<DashboardResponse> {
      const [totalUsers, activeUsers, totalRoles, recentUsers] = await Promise.all([
        options.userRepository.countTotalUsers(),
        options.userRepository.countActiveUsers(),
        options.roleRepository.countRoles(),
        options.userRepository.listRecentUsers(5),
      ])

      return {
        metrics: [
          {
            label: translate(locale, 'dashboard.totalUsersLabel'),
            value: totalUsers,
            trend: translate(locale, 'dashboard.totalUsersTrend'),
          },
          {
            label: translate(locale, 'dashboard.activeUsersLabel'),
            value: activeUsers,
            trend: translate(locale, 'dashboard.activeUsersTrend'),
          },
          {
            label: translate(locale, 'dashboard.totalRolesLabel'),
            value: totalRoles,
            trend: translate(locale, 'dashboard.totalRolesTrend'),
          },
        ],
        recentUsers,
      }
    },
  }
}

export type DashboardService = ReturnType<typeof createDashboardService>
