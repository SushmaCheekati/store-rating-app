import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { ROLES_KEY } from '../decorators/roles.decorator';

// Reflector is available at runtime in @nestjs/core but not in its .d.ts for this version.
// We use require() to access it while keeping @nestjs/core as the runtime source.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { Reflector } = require('@nestjs/core');

@Injectable()
export class RolesGuard implements CanActivate {
    private reflector = new Reflector();

    canActivate(context: ExecutionContext): boolean {
        const requiredRoles: string[] | undefined = this.reflector.getAllAndOverride(ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (!requiredRoles) return true;

        const { user } = context.switchToHttp().getRequest();
        if (!user || !requiredRoles.includes(user.role)) {
            throw new ForbiddenException('Access denied: insufficient permissions');
        }
        return true;
    }
}
