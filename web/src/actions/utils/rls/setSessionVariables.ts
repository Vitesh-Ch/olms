import { Privilege, Role } from '@/sharedinterfaces/auth/role.interface';
import { prisma } from '../../../../lib/prisma'
import { Prisma, PrismaClient } from '@prisma/client';

export const setSessionVariables = async (role: Role, userId?: string, mobileNumber?: string, tx: Prisma.TransactionClient | PrismaClient = prisma) => {
    if (!role) {
        throw new Error('Role is required');
    }
    try {
        // Ensure database connection if using global client
        // if ('$connect' in tx) await (tx as any).$connect();

        // Set the role
        await tx.$executeRawUnsafe(`SELECT set_config('app.current_user_role', '${role}', false)`);
        // Verify the role
        // const roleResult = await prisma.$queryRawUnsafe(`SHOW app.current_user_role`);

        if (userId) {
            await tx.$executeRawUnsafe(`SELECT set_config('app.current_user_id', '${userId}', false)`);

            // Verify the user ID
            // const userIdResult = await prisma.$queryRawUnsafe(`SHOW app.current_user_id`);
        }

        if (mobileNumber) {
            await tx.$executeRawUnsafe(`SELECT set_config('app.current_user_mobile_number', '${mobileNumber}', false)`);

            // Verify the user ID
            // const mobileNumberResult = await prisma.$queryRawUnsafe(`SHOW app.current_user_mobile_number`);
        }
        return tx;
    } catch (error) {
        console.error('Error setting session variables:', {
            message: error instanceof Error ? error.message : 'error received',
            stack: error instanceof Error ? error.stack : 'stack',
            role,
            userId,
        });
        throw error;
    }
};

export const setSessionVariablesForAdmin = async (role: Role, privileges?: Privilege[], userId?: string, username?: string, tx: Prisma.TransactionClient | PrismaClient = prisma) => {
    if (!role) {
        throw new Error('Role is required');
    }
    try {
        // Ensure database connection
        // await prisma.$connect();
        // Set the role
        await tx.$executeRawUnsafe(`SELECT set_config('app.current_user_role', '${role}', false)`);
        // Verify the role
        // const roleResult = await prisma.$queryRawUnsafe(`SHOW app.current_user_role`);
        // console.log('Role set:******************', roleResult);

        if (userId) {
            await tx.$executeRawUnsafe(`SELECT set_config('app.current_user_id', '${userId}', false)`);

            // Verify the user ID
            // const userIdResult = await prisma.$queryRawUnsafe(`SHOW app.current_user_id`);
            // console.log('userIdResult:******************', userIdResult);

        }

        if (privileges) {
            const privilegeArrayLiteral = `{${privileges.join(',')}}`; // Formats as {FERTILIZERS_LEGACY}
            await tx.$executeRawUnsafe(`SELECT set_config('app.current_user_privileges', '${privilegeArrayLiteral}', false)`);

            // Verify the privilege
            // const privilegeResult = await prisma.$queryRawUnsafe(`SHOW app.current_user_privileges`);
            // console.log('privilegeResult:******************', privilegeResult);

        }

        if (username) {
            await tx.$executeRawUnsafe(`SELECT set_config('app.current_user_username', '${username}', false)`);

            // Verify the username
            // const usernameResult = await prisma.$queryRawUnsafe(`SHOW app.current_user_username`);
            // console.log('usernameResult:******************', usernameResult);

        }
        return tx;
    } catch (error) {
        console.error('Error setting session variables:', {
            message: error instanceof Error ? error.message : 'error received',
            stack: error instanceof Error ? error.stack : 'stack',
            role,
            userId,
        });
        throw error;
    }
};

export const setSessionVariablesForStaff = async (role: Role, privileges?: Privilege[], userId?: string, mobileNumber?: string, username?: string, tx: Prisma.TransactionClient | PrismaClient = prisma) => {
    if (!role) {
        throw new Error('Role is required');
    }
    try {
        // Ensure database connection
        // await prisma.$connect();
        // Set the role
        await tx.$executeRawUnsafe(`SELECT set_config('app.current_user_role', '${role}', false)`);
        // Verify the role
        // const roleResult = await prisma.$queryRawUnsafe(`SHOW app.current_user_role`);
        // console.log('Role set:******************', roleResult);

        if (userId) {
            await tx.$executeRawUnsafe(`SELECT set_config('app.current_user_id', '${userId}', false)`);

            // Verify the user ID
            // const userIdResult = await prisma.$queryRawUnsafe(`SHOW app.current_user_id`);
            // console.log('userIdResult:******************', userIdResult);

        }

        if (privileges) {
            const privilegeArrayLiteral = `{${privileges.map(p => `"${p}"`).join(',')}}`; // Formats as {"FERTILIZERS_LEGACY_CREATE", "PESTICIDES_LEGACY_DISTRICT_WRITE"}
            // console.log('privilegeArrayLiteral:******************', privilegeArrayLiteral);

            await tx.$executeRawUnsafe(`SELECT set_config('app.current_user_privileges', '${privilegeArrayLiteral}', false)`);

            // Verify the privilege
            // const privilegeResult = await prisma.$queryRawUnsafe(`SHOW app.current_user_privileges`);
            // console.log('privilegeResult:******************', privilegeResult);
        }


        if (mobileNumber) {
            await tx.$executeRawUnsafe(`SELECT set_config('app.current_user_mobile_number', '${mobileNumber}', false)`);

            // Verify the username
            // const mobileNumberResult = await prisma.$queryRawUnsafe(`SHOW app.current_user_mobile_number`);
            // console.log('mobileNumberResult:******************', mobileNumberResult);

        }
        if (username) {
            await tx.$executeRawUnsafe(`SELECT set_config('app.current_user_username', '${username}', false)`);

            // Verify the username
            // const usernameResult = await prisma.$queryRawUnsafe(`SHOW app.current_user_username`);
            // console.log('usernameResult:******************', usernameResult);

        }
        return tx;
    } catch (error) {
        console.error('Error setting session variables:', {
            message: error instanceof Error ? error.message : 'error received',
            stack: error instanceof Error ? error.stack : 'stack',
            role,
            userId,
        });
        throw error;
    }
};

export const setSessionVariablesForSystem = async () => {
    const role = 'system'; // Set role directly

    try {
        // Ensure database connection
        await prisma.$connect();
        // Set the role
        await prisma.$executeRawUnsafe(`SELECT set_config('app.current_user_role', '${role}', false)`);
        return prisma;
    } catch (error) {
        console.error('Error setting session variables:', {
            message: error instanceof Error ? error.message : 'error received',
            stack: error instanceof Error ? error.stack : 'stack',
            role,
        });
        throw error;
    }
};

export const clearSessionVariables = async () => {
    try {
        await prisma.$executeRawUnsafe(`SELECT set_config('app.current_user_role', '', false)`);
        await prisma.$executeRawUnsafe(`SELECT set_config('app.current_user_id', '', false)`);
        await prisma.$executeRawUnsafe(`SELECT set_config('app.current_user_mobile_number', '', false)`);
    } catch (error) {
        console.error('Error clearing session variables:', error);
    }
};

export async function setSystemRole<T>(
    callback: (tx: Prisma.TransactionClient) => Promise<T>
): Promise<T> {
    await prisma.$connect();
    return prisma.$transaction(async (tx) => {
        await tx.$executeRawUnsafe(`SELECT set_config('app.current_user_role', 'system', true)`);
        return callback(tx); // tx is correctly typed now
    }, {
        timeout: 30000,
        maxWait: 10000,
    });
}