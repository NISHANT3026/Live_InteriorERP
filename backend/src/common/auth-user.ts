import { UserRole } from "@prisma/client";

export interface AuthUser {
  sub: string;
  userId: string;
  companyId: string;
  role: UserRole;
  email: string;
}
