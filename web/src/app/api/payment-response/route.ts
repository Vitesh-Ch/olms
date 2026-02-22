import { findApplicationByID } from '@/actions/application/application';
import { createCache } from '@/actions/utils/cache/cache';
import { NodeCacheWrapper } from '@/actions/utils/cache/nodeCache';
import { NextResponse } from 'next/server';
import { prisma } from '@/prismaprisma';
import { generatePaymentReceiptPdf } from '@/actions/pdf-forms/payment/paymentPdf';
import { setSessionVariablesForSystem } from '@/actions/utils/rls/setSessionVariables';

const globalCache = globalThis as unknown as { cache?: Cache & NodeCacheWrapper };

const getCache = (): Cache & NodeCacheWrapper => {
    if (!globalCache.cache) {
        const cacheType = process.env.CACHE_TYPE || 'memory';
        globalCache.cache = createCache(cacheType as 'redis' | 'memory') as Cache & NodeCacheWrapper;
        console.debug('[Cache] Initialized global cache instance');
    } else {
        console.debug('[Cache] Reusing global cache instance');
    }
    return globalCache.cache;
};
const cache: Cache & NodeCacheWrapper = getCache();

export async function POST(req: Request) {
    await setSessionVariablesForSystem();
    const formData = await req.formData();
    const response = Object.fromEntries(formData.entries());
    const cachedApplicationId = await cache.get(response.DTID as string);
    let id = cachedApplicationId;
    if (response) {
        const application = await findApplicationByID(id as string);
        if (!application) {
            return NextResponse.json({ error: 'Application not found' }, { status: 404 });
        }

        const { type } = application.applicationForm;

        const dataKeyMap: Record<string, keyof typeof application> = {
            NEW: 'formData',
            AMENDMENT: 'amendmentData',
            RENEWAL: application.renewalData ? 'renewalData' : 'formData',
        };

        const dataKey = dataKeyMap[type];
        const sourceData = JSON.parse(JSON.stringify(application[dataKey]));

        if (!sourceData) {
            return NextResponse.json({ error: `No data found for type: ${type}` }, { status: 400 });
        }

        const updatedFormData = {
            ...sourceData,
            challanDetails: {
                ...sourceData.challanDetails,
                paymentStatus: String(response.Status),
                challanNo: String(response.CFMS_TRID),
            },
        };

        // Update only the relevant field based on type
        const updateData: Record<string, any> = {
            [dataKey]: updatedFormData,
        };

        await prisma.application.update({
            where: { id: application.id },
            data: updateData,
        });
        console.log(updatedFormData.challanDetails, "****");

        const pdfBytes = await generatePaymentReceiptPdf(application.id, updatedFormData.challanDetails);
console.log(pdfBytes,"pdfBytes")
        return new Response(Buffer.from(pdfBytes), {
            status: 200,
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': 'inline; filename=payment-receipt.pdf',
            },
        });
    }
}