import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

async function setSystemRole<T>(
    callback: (tx: any) => Promise<T>
): Promise<T> {
    await prisma.$connect();
    return prisma.$transaction(async (tx) => {
        await tx.$executeRawUnsafe(`SELECT set_config('app.current_user_role', 'system', true)`);
        return callback(tx);
    }, {
        timeout: 30000,
        maxWait: 10000,
    });
}

async function debug() {
    try {
        console.log("--- Deep Dive Debugging ---");

        await setSystemRole(async (tx) => {
            // 1. All Application Statuses Distribution
            const allStats = await tx.application.groupBy({
                by: ['department', 'status'],
                _count: { _all: true }
            });
            console.log("All Applications Distribution:", JSON.stringify(allStats, null, 2));

            // 2. Types of Form per Department
            const formStats = await tx.applicationForm.findMany({
                select: { department: true, type: true, subCategory: true, name: true }
            });
            console.log("Application Forms count:", formStats.length);

            // 3. Inspect Seeds License Data for Crops/Hybrids
            const seedsLicense = await tx.license.findFirst({
                where: {
                    applications: { some: { department: "SEEDS" } },
                    status: "APPROVED"
                }
            });
            if (seedsLicense) {
                console.log("Full Seeds License Data (for approval counting):");
                console.log(JSON.stringify(seedsLicense.licenseData, null, 2));
            }

            // 4. Look for ANY application with non-null reports_data and status not IN_PROGRESS
            const completedReports = await tx.application.findMany({
                where: {
                    reportsData: { not: null },
                    status: { not: "IN_PROGRESS" }
                },
                take: 5
            });
            console.log("Reports with status NOT IN_PROGRESS:", JSON.stringify(completedReports, null, 2));

            // 5. Look for stock values in formData (maybe they are not in reportsData?)
            // Raw query to check if 'quantity' or 'total' exists in JSON
            const samples = await tx.application.findMany({ take: 10 });
            console.log("Sample Application formData (first one):", JSON.stringify(samples[0]?.formData, null, 2));
        });

    } catch (error) {
        console.error("Debug Error:", error);
    } finally {
        await prisma.$disconnect();
    }
}

debug();
