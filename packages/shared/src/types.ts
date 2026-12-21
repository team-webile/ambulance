// Shapes returned by the AAML API (/api/v1). Keep in step with api/app/Http/Resources.

export type UserRole = 'customer' | 'driver' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  /** Drivers only. */
  on_duty?: boolean;
  created_at: string | null;
}

export interface AuthResponse {
  token: string;
  user: User;
}

/** Laravel's validation error body (HTTP 422). */
export interface ValidationErrorBody {
  message: string;
  errors: Record<string, string[]>;
}
