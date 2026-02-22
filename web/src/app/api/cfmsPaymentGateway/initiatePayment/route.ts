'use server';
import { findApplicationByID } from '@/actions/application/application';
import { ChallanDetails } from '@/sharedinterfaces/additionalInterfaces/challanDetails.interface';
import { SeedsFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { prisma } from '@/prismaprisma';
import { NodeCacheWrapper } from '@/actions/utils/cache/nodeCache';
import { createCache } from '@/actions/utils/cache/cache';

const CFMS_URL = process.env.CFMS_GATEWAY_URL;
console.log('[CFMS] Gateway URL:', CFMS_URL);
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

export async function POST(req: NextRequest) {
    try {
        const data = await req.json();
        console.log('[CFMS] Received payment initiation request:', data);
        const authHeader = req.headers.get('Authorization');
        if (!authHeader || !authHeader.startsWith('Bearer')) {
            return null;
        }
        const token = authHeader.split(' ')[1];

        // Generate a unique Department Transaction ID
        const uniqueDTId = uuidv4();
        const uniqueRId = uuidv4();
        // Fiscal Year Calculation
        const currentYear = new Date().getFullYear();
        const nextYear = currentYear + 1;
        const fiscalYear = `${currentYear}-${nextYear.toString().slice(-2)}`;

        // Prepare form data
        const formData = new URLSearchParams();
        formData.append('DC', data.dc as string);
        formData.append('DTId', uniqueDTId);
        formData.append('RN', data.rn as string);
        formData.append('RID', uniqueRId);
        formData.append('TA', data.amount as string);
        formData.append('Mobile', data.mobile as string);
        formData.append('email', data.email as string);
        formData.append('Ch', `${data.hoa},${data.ddoCode},${data.serviceCode},${data.amount}`);
        formData.append('RUrl', data.returnUrl as string);
        console.log('[CFMS] Form Data:', Object.fromEntries(formData));
        const application = await findApplicationByID(data.applicationId, token);
        if (!application) {
            return NextResponse.json({ error: 'Application not found' }, { status: 404 });
        }
        const { type } = application.applicationForm;

        const dataKeyMap: Record<string, keyof typeof application> = {
            NEW: 'formData',
            AMENDMENT: 'amendmentData',
            RENEWAL: 'renewalData',
        };

        const dataKey = dataKeyMap[type];
        const sourceData = JSON.parse(JSON.stringify(application[dataKey]));

        if (!sourceData) {
            return NextResponse.json({ error: `No data found for type: ${type}` }, { status: 400 });
        }

        // Update challanDetails within the relevant data field
        let updatedFormData: any = sourceData || {};
        const challanDetails: ChallanDetails = {
            ...updatedFormData.challanDetails,
            dtId: uniqueDTId,
            paymentStatus: 'Payment Initiated',
        };
        updatedFormData.challanDetails = challanDetails;
        console.log('[CFMS] Updated Challan Details:', updatedFormData);

        // Dynamically update only the relevant field based on type
        const updateData: Record<string, any> = {
            applicantId: data.applicantId,
            applicationFormId: data.applicationFormId,
            jurisdictionId: data.jurisdictionId,
            department: data.department,
            status: data.status,
            referenceNo: data.referenceNo,
            updatedTimeStamp: new Date(),
            isDeleted: data.isDeleted ?? false,
        };

        // Assign updatedFormData to the appropriate field based on type
        updateData[dataKey] = JSON.parse(JSON.stringify(updatedFormData));

        console.log('[CFMS] Update Data:', updateData);

        // Update application with the relevant field
        await prisma.application.update({
            where: { id: data.applicationId },
            data: updateData,
        });
        await cache.set(uniqueDTId, application.id);

        // Return an HTML form that auto-submits to CFMS
        const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Redirecting to CFMS...</title>
        </head>
        <body>
          <form id="cfmsForm" action="${CFMS_URL}" method="POST">
            ${Array.from(formData.entries())
                .map(([key, value]) => `<input type="hidden" name="${key}" value="${value}">`)
                .join('')}
          </form>
          <script>
            document.getElementById("cfmsForm").submit();
          </script>
        </body>
      </html>
    `;

        return new NextResponse(html, {
            status: 200,
            headers: {
                'Content-Type': 'text/html',
            },
        });
    } catch (error) {
        console.error('Error processing payment request:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}