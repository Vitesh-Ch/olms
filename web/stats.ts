import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
dotenv.config();

const prisma = new PrismaClient();

async function run() {
    await prisma.$connect();
    const r = await prisma.application.groupBy({
        by: ['department', 'status'],
        _count: { _all: true }
    });
    console.log("DISTRIBUTION_START");
    console.log(JSON.stringify(r, null, 2));
    console.log("DISTRIBUTION_END");

    const reports = await prisma.application.findMany({
        where: { applicationForm: { type: "REPORTS" } },
        select: { status: true, department: true }
    });
    console.log("REPORTS_START");
    console.log(JSON.stringify(reports, null, 2));
    console.log("REPORTS_END");

    await prisma.$disconnect();
}
run();
