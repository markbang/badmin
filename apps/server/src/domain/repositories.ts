import type {
  CreateRoleInput,
  CreateUserInput,
  DashboardResponse,
  ListRolesResponse,
  ListUsersResponse,
  PermissionDefinition,
  ResetUserPasswordInput,
  RoleDetail,
  RoleListQuery,
  SessionUser,
  UserBatchActionInput,
  UserListQuery,
  UpdateRoleInput,
  UpdateUserInput,
  UserDetail,
} from '@repo/contracts'

export interface AuthSessionRecord extends SessionUser {
  sessionVersion: number
}

export interface AuthUserRecord extends AuthSessionRecord {
  passwordHash: string
}

export interface AuthUserRepository {
  findForAuthByEmail(email: string): Promise<AuthUserRecord | null>
  findAuthUserById(userId: string): Promise<AuthUserRecord | null>
  findSessionUserById(userId: string): Promise<AuthSessionRecord | null>
  touchLastLogin(userId: string): Promise<void>
  revokeSessions(userId: string): Promise<void>
  updatePassword(
    userId: string,
    payload: Pick<ResetUserPasswordInput, 'nextPassword'> & { passwordHash: string },
  ): Promise<void>
}

export interface UserRepository {
  listUsers(query: UserListQuery): Promise<ListUsersResponse>
  listRecentUsers(limit: number): Promise<DashboardResponse['recentUsers']>
  countActiveUsers(): Promise<number>
  countTotalUsers(): Promise<number>
  findUserById(userId: string): Promise<UserDetail | null>
  findUserByEmail(email: string): Promise<UserDetail | null>
  createUser(
    payload: Omit<CreateUserInput, 'password'> & { passwordHash: string },
  ): Promise<UserDetail>
  updateUser(userId: string, payload: UpdateUserInput): Promise<UserDetail>
  setUserStatus(userId: string, status: UserDetail['status']): Promise<void>
  deleteUser(userId: string): Promise<void>
  revokeSessions(userId: string): Promise<void>
  updatePassword(
    userId: string,
    payload: Pick<ResetUserPasswordInput, 'nextPassword'> & { passwordHash: string },
  ): Promise<void>
}

export interface RoleRepository {
  countRoles(): Promise<number>
  listRoles(query: RoleListQuery): Promise<Pick<ListRolesResponse, 'items' | 'pagination'>>
  listPermissionDefinitions(): Promise<PermissionDefinition[]>
  findRoleById(roleId: string): Promise<RoleDetail | null>
  findRoleBySlug(slug: string): Promise<RoleDetail | null>
  findRolesByIds(roleIds: string[]): Promise<Array<Pick<RoleDetail, 'id' | 'name' | 'slug'>>>
  createRole(payload: CreateRoleInput): Promise<RoleDetail>
  updateRole(roleId: string, payload: UpdateRoleInput): Promise<RoleDetail>
  deleteRole(roleId: string): Promise<void>
}
