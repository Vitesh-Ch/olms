import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { DOMParser } from '@xmldom/xmldom';
import { SignedXml } from 'xml-crypto';
import signpdf from '@signpdf/signpdf';
import * as fs from 'fs';
import { NextRequest, NextResponse } from 'next/server';
import { readdir } from 'fs/promises';
import { v4 as uuidv4 } from 'uuid';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { setSessionVariablesForSystem } from '@/actions/utils/rls/setSessionVariables';
import { prisma } from '@/prismaprisma';
import { format } from 'date-fns';
import { findApplicationByIDInVerificationData } from '@/actions/applicationStatus/applicationStatus';
import CDACeSignSigner from '../signer';
import {
    FertilizerFandA2InspectionReport,
    InspectionDocumentRemarks,
} from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { FandA2EquipmentInspectionReport } from '@/sharedinterfaces/fertilizers/reports/fAndA2EquipmentInspectionReport';
import { ActionsTaken } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { Action } from '@/sharedinterfaces/applicationForm/applicationForm.interface';

// Configuration
const CERT_PATH = join(process.cwd(), 'src', 'actions', 'utils', 'eSign', 'certs', 'asp-cert.pem');
const UPLOAD_ROOT_PATH = process.env.APPLICATION_UPLOAD_DIR;

export async function POST(req: NextRequest) {
    try {
        console.log('Received eSign callback request');
        const formData = await req.formData();
        const eSignResponse = formData.get('eSignResponse') as string;
        const espTxnID = formData.get('espTxnID') as string;

        if (!eSignResponse || !espTxnID) {
            return NextResponse.json({ error: 'Missing eSignResponse or espTxnID' }, { status: 400 });
        }

        // Parse XML response
        const parser = new DOMParser();
        const doc = parser.parseFromString(eSignResponse, 'application/xml');

        // Verify XML Signature
        const sig = new SignedXml();
        sig.publicCert = readFileSync(CERT_PATH, 'utf8');
        sig.loadSignature(doc.getElementsByTagNameNS('http://www.w3.org/2000/09/xmldsig#', 'Signature')[0] as unknown as Node);
        // const isValid = sig.checkSignature(eSignResponse);
        /*
        if (!isValid) {
            console.error('Signature validation errors:', sig);
            return NextResponse.json({ error: 'Invalid signature from C-DAC' }, { status: 400 });
            }*/

        // Extract transaction metadata
        const esignRespElement = doc.getElementsByTagName('EsignResp')[0];
        const txn = esignRespElement.getAttribute('txn');
        const status = esignRespElement.getAttribute('status');

        console.log(status, 'Status ');
        // Save XML response
        if (!UPLOAD_ROOT_PATH) {
            throw new Error('UPLOAD_ROOT_PATH is not defined');
        }
        await setSessionVariablesForSystem();
        let applicationStatus = await findApplicationByIDInVerificationData(espTxnID);
        console.log(' applicationStatus before updating', applicationStatus);
        const applicationId = applicationStatus?.applicationId;
        mkdirSync(UPLOAD_ROOT_PATH, { recursive: true });
        // Locate PDF file
        const pdfPath = join(UPLOAD_ROOT_PATH, `${applicationId}`); //base application directory
        const subPath = join(pdfPath!, 'inspection'); // sub directory
        const xmlPath = join(subPath, `response_${espTxnID}.xml`);
        writeFileSync(xmlPath, eSignResponse);

        if (status === '1') {
            const partialName = `${espTxnID}_inspection`;
            const files = await readdir(subPath);

            // Filter for PDF files that include the partial name
            const matchingFiles = files.filter((file) => file.endsWith('.pdf') && file.includes(partialName));
            if (!matchingFiles.length) {
                throw new Error(`No unsigned PDF found for txn ID: ${espTxnID}`);
            }
            const fileName = matchingFiles[0];
            console.log('fileName', fileName);
            const unSignedPDFPath = join(subPath, fileName);
            const formattedDate = format(new Date(), 'yyyyMMdd-HHmmss');
            const outputFileName = `${formattedDate}_${applicationId}_inspection_signed.pdf`;
            const outputPath = join(subPath, outputFileName);

            const pdfBuffer = readFileSync(unSignedPDFPath);

            // Inject CDAC signature using CDACeSignSigner
            const signer = createCdacSigner(xmlPath);
            const signedPdf = await signpdf.sign(pdfBuffer, signer);
            console.log('PDF sign injected successfully');

            writeFileSync(outputPath, signedPdf);
            const docLabel = getLabel(fileName);

            const document: Document = {
                id: uuidv4(),
                name: 'signed_inspection_document',
                url: outputFileName,
                label: docLabel ?? '',
                actions: Action.APPROVE
            };
            console.log(espTxnID, 'espTxnID');

            // Update application status
            if (applicationStatus) {
                let actionTaken: ActionsTaken = JSON.parse(JSON.stringify(applicationStatus.actionTaken))
                let inspectionDocs = actionTaken?.inspectionDocs
                console.log('inspectionDocs', inspectionDocs)
                const key = extractFileNameKey(fileName)
                console.log('key in route', key)
                let fileterDocs = inspectionDocs?.filter(doc => {
                    const pattern = new RegExp(`application_${key}\\.pdf$`, "i");
                    return !pattern.test(doc.url);
                }) ?? []
                console.log('fileterDocs', fileterDocs)
                fileterDocs.push(document)
                actionTaken.inspectionDocs = JSON.parse(JSON.stringify(fileterDocs))
                applicationStatus.actionTaken = JSON.parse(JSON.stringify(actionTaken))
                // let verificationData: FertilizerFandA2InspectionReport = applicationStatus.verificationData
                //     ? JSON.parse(JSON.stringify(applicationStatus.verificationData))
                //     : null;
                // if (!verificationData) {
                //     verificationData = {} as FertilizerFandA2InspectionReport; // Initialize if null
                // }
                // // Update isSigned status for the matching object
                // verificationData = getUpdatedVerificationObject(verificationData, espTxnID);

                // // Initialize fertilizerInspectionDocs if it doesn't exist
                // if (!Array.isArray(verificationData.fertilizerInspectionDocs)) {
                //     verificationData.fertilizerInspectionDocs = [];
                // }
                // verificationData.fertilizerInspectionDocs.push(document);

                // console.log('verification data after update in route', JSON.parse(JSON.stringify(verificationData)))
                const updatedApplicationStatus = await prisma.applicationStatus.update({
                    where: {
                        id: applicationStatus.id,
                        isDeleted: false,
                    },
                    data: {
                        verificationData: JSON.parse(JSON.stringify(applicationStatus.verificationData)),
                        actionTaken: actionTaken
                            ? JSON.parse(JSON.stringify(actionTaken))
                            : null,
                        updatedTimeStamp: new Date(),
                    },
                });
                console.log('application status updated successfully', JSON.parse(JSON.stringify(updatedApplicationStatus.verificationData)));
            }
            return NextResponse.json({
                success: true,
                transactionId: txn || espTxnID,
                signedPdfPath: outputFileName,
            });
        }

        return NextResponse.json({
            success: false,
            transactionId: txn || espTxnID,
            status,
            message: 'eSign process not successful',
        });
    } catch (err: any) {
        console.error('eSign callback error:', err);
        return NextResponse.json({ error: 'Internal server error esignkdfb' }, { status: 500 });
    }
}
export const getUpdatedVerificationObject = (
    verificationData: FertilizerFandA2InspectionReport,
    espTxnID: string
): FertilizerFandA2InspectionReport => {
    if (!verificationData || !espTxnID) return verificationData;

    const clonedData: FertilizerFandA2InspectionReport = JSON.parse(JSON.stringify(verificationData));

    // 1. Check saleInspectionDetails
    if (clonedData.saleInspectionDetails?.id === espTxnID) {
        clonedData.saleInspectionDetails.isSigned = true;
        return clonedData;
    }

    // 2. Check godownInspectionDetails array
    if (Array.isArray(clonedData.godownInspectionDetails)) {
        for (const item of clonedData.godownInspectionDetails) {
            if (item?.id === espTxnID) {
                item.isSigned = true;
                return clonedData;
            }
        }
    }

    // 3. Check equipmentInspectionReport object
    const equipmentReport = clonedData.equipmentInspectionReport;
    if (equipmentReport) {
        for (const key in equipmentReport) {
            const item = equipmentReport[key as keyof FandA2EquipmentInspectionReport];
            if (item?.id == espTxnID) {
                item.isSigned = true;
                return clonedData;
            }
        }
    }
    console.log('no matching object found');
    return clonedData;
};

const createCdacSigner = (xmlPath: string): CDACeSignSigner => {
    const xml = fs.readFileSync(xmlPath, 'utf-8');
    const base64 = xml.match(/<DocSignature[^>]*>([^<]+)<\/DocSignature>/)?.[1];
    if (!base64) throw new Error('❌ No <DocSignature> found in XML');

    const pkcs7 = Buffer.from(base64, 'base64');
    return new CDACeSignSigner(pkcs7);
};

const getLabel = (key: string) => {

    const fileNameKey = extractFileNameKey(key);
    const customLabels: Record<string, string> = {
         equipMicroNutrientReport: 'EQUIPMENT INSPECTION REPORT FOR MICRO NUTRIENT FORMULATIONS',
        equipNPKGranulatedReport: 'EQUIPMENT INSPECTION REPORT FOR NPK GRANULATED MIXTURE FERTILIZERS',
        equipBioFertlizersReport: 'EQUIPMENT INSPECTION REPORT FOR BIO FERTILIZERS',
        equipOrganicFertlizersReport: 'EQUIPMENT INSPECTION REPORT FOR ORGANIC FERTILIZERS',
        equipSSPReport: 'EQUIPMENT INSPECTION REPORT FOR SSP',
        equipMicroNutrientsStraightReport: 'EQUIPMENT INSPECTION REPORT FOR MICRO-NUTRIENTS (STRAIGHT)',
        equipPotassiuReport: 'EQUIPMENT INSPECTION REPORT FOR STRAIGHT POTASSIUM FERTILISERS',
        equipNonEdibleReport: 'EQUIPMENT INSPECTION REPORT FOR NON-EDIBLE DE OILED CAKE FERTILIZERS',
        equipWaterSoubleRerport: 'EQUIPMENT INSPECTION REPORT FOR 100% WATER SOLUBLE COMPLEX',
        equipWaterMixtureRerport: 'EQUIPMENT INSPECTION REPORT FOR MIXURE FERTILIZERS',
        equipBeneficialReport: 'EQUIPMENT INSPECTION REPORT FOR BENEFICIAL ELEMENTS',
        equipNitrogenousReport: 'EQUIPMENT INSPECTION REPORT FOR STRAIGHT NITROGENOUS FERTILIZERS',
        equipSulphurReport: 'EQUIPMENT INSPECTION REPORT FOR STARIGHT SULPHUR FERTILIZERS',
        equipFortifiedReport: 'EQUIPMENT INSPECTION REPORT FOR FORTIFIED FERTILIZERS',
        equipLiquidReport: 'EQUIPMENT INSPECTION REPORT FOR LIQUID FERTILIZERS',
        manufacturing: 'MANUFACTURING INSPECTION REPORT',
        godown: 'GODOWN INSPECTION REPORT',
        retail: 'RETAIL INSPECTION REPORT',
        wholesale: 'SALE PREMISES INSPECTION REPORT',
        equipLipaseSaccharomycesCerevisiaePowderReport: 'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS',
        equipHumicAcid5PercentPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humic Acid - 5% (Powder)',
        equipPotassiumHumate49PercentPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Potassium Humate - 49% (Powder)',
        equipHumatesAndFulvates22PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humates and Fulvates - 22% (Liquid)',
        equipHumates12Point5PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humates - 12.5% (Liquid)',
        equipHumicAcid51PercentGranularReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humic Acid - 51% (Granular)',
        equipHumicAcid6PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humic Acid - 6% (Liquid)',
        equipHumicAcid15PercentGranularReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humic Acid - 1.5% (Granules)',
        equipHumicAcidAndFulvicAcid2505PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humic Acid and Fulvic Acid – 25.05% (Liquid)',
        equipHumicAcidAndFulvicAcid76PercentPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humic Acid and Fulvic Acid – 76% (Powder)',
        equipAscophyllumNodosum15PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Ascophyllum nodosum – 15% (Liquid)',
        equipSargassumTenerrimum2PercentGranularReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Sargassum tenerrimum – 2% (Granular)',
        equipKappaphycusAlvarezii24PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Kappaphycus alvarezii – 24% (liquid)',
        equipSargassumTenerrimum10PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Sargassum tenerrimum – 10% (Liquid)',
        equipAscophyllumNodosum7PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Ascophyllum nodosum – 7% (Liquid)',
        equipKappaphycusAlvarezii7Point2PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Kappaphycus alvarezii – 7.2% (Liquid)',
        equipKappaphycusAlvarezii9Point5PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Kappaphycus alvarezii – 9.5% (Liquid)',
        equipKappaphycusAlvareziiAndSargassumSwartziiLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Kappaphycus alvarezii and Sargassum swartzii in ratio of 1:1 (Liquid)',
        equipAdhatodaVassicaPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Adhatoda vassica (Powder)',
        equipSpirulina10PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Spirulina 10% (Liquid)',
        equipAdhatodaVasicaExtract2PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Adhatoda vasica extract 2% (Liquid)',
        equipMixtureHumicAminoVitaminsBioChemicalsPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of Humic Acid, Amino Acid, Vitamins and Bio-Chemicals (Powder)',
        equipMixtureSeaweedAndAlgalExtractLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of seaweed extract and algal extract (Liquid)',
        equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of Seaweed extract: Humic and Fulvic acid, Amino acids and Vitamins (Liquid)',
        equipMixtureAntioxidantAndVitaminsPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of Antioxidant and Vitamins (Powder)',
        equipMixtureHumicAcidSeaweedExtractLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of Humic acid and Seaweed extract (Liquid)',
        equipMixtureHumicAcidSeaweedExtractPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of Humic acid and Seaweed extract (Powder)',
        equipMixtureHumicAcidSeaweedExtractGranulesReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of Humic acid and Seaweed extract (Granules)',
        equipMixtureBotanicalSeaweedExtractLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of Botanical extract and Seaweed extract (Liquid)',
        equipProteinHydrolysate62AnimalLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate 62.1% (Animal Source) (Liquid)',
        equipProteinHydrolysate36AnimalLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein Hydrolysates 36.04% (Animal Source) (Liquid)',
        equipProteinHydrolysates25PlantLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein Hydrolysates 25% (Plant Source) (Liquid)',
        equipVinasseResidueGlutamicAcid18LiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Vinasse residue (Glutamic acid 18%) (Liquid)',
        equipProteinHydrolysate169PlantLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate 16.9% (Plant Source) (Liquid)',
        equipBacterialBiomassHydrolysateAminoAcids2LiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Bacterial biomass hydrolysate (Amino acids 2%) (Liquid)',
        equipProteinHydrolysate15PlantGranulesReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate 1.5% (Plant Source) (Granules)',
        equipProteinHydrolysate625AnimalLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate 62.5% (Animal Source) (Liquid)',
        equipProteinHydrolysate10PlantLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate (Amino acids 10%) (Plant Source) (Liquid)',
        equipProteinHydrolysate5PlantPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate (Amino acids 5%) (Plant Source) (Powder)',
        equipProteinHydrolysate20PlantLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate (Amino acids 20%) (Plant Source) (Liquid)',
        equipProteinHydrolysate27PlantPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate 27% (Plant Source) (Powder)',
        equipLipoChitooligosaccharidesEColiLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Lipo-chitooligosaccharides from Escherichia coli (Liquid)',
        equipMicrobialCellMethylococcusCapsulatusPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Microbial cell (Methylococcus capsulatus): 1 x 10⁹ cfu/g (Powder)',
        equipMicrobialConsortium107PowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Microbial Consortium 1 x 10⁷ cfu/g',
        equip2BromoIndole3Carboxaldehyde1ppmLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: 2-Bromo-(1H)-Indole-3 Carboxaldehyde 1ppm (Liquid)',
    };
    return fileNameKey ? customLabels[fileNameKey] || null : null;
};
function extractFileNameKey(key: string): string | null {
    const match = key.match(/_inspection_(.+)\.pdf$/);
    return match ? match[1] : null;
}