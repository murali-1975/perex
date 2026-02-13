import { auth } from '@/auth';
import { UnauthorizedError } from '@/lib/errors';

/**
 * Authentication result interface
 */
export interface AuthResult {
    userId: string;
    user: {
        id: string;
        name?: string | null;
        email?: string | null;
    };
}

/**
 * Require authentication and return user info
 * @throws UnauthorizedError if not authenticated
 */
export async function requireAuth(): Promise<AuthResult> {
    const session = await auth();

    if (!session?.user?.id) {
        throw new UnauthorizedError('Authentication required');
    }

    return {
        userId: session.user.id,
        user: {
            id: session.user.id,
            name: session.user.name,
            email: session.user.email,
        },
    };
}

/**
 * Higher-order function to wrap handlers with authentication
 * @param handler - Function that requires userId
 * @returns Authenticated handler result
 */
export async function withAuth<T>(
    handler: (userId: string) => Promise<T>
): Promise<T> {
    const { userId } = await requireAuth();
    return handler(userId);
}

/**
 * Check if user is authenticated without throwing
 * @returns User info or null
 */
export async function getAuthUser(): Promise<AuthResult | null> {
    try {
        return await requireAuth();
    } catch {
        return null;
    }
}
