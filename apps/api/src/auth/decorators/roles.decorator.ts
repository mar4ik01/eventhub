import { SetMetadata } from '@nestjs/common';

export type Role = 'USER' | 'ORGANIZER' | 'ADMIN';

export const ROLES_KEY = 'roles';

// Usage: @Roles('ADMIN') or @Roles('ORGANIZER', 'ADMIN')
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
