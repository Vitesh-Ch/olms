'use server'
import { PDFDocument, PDFFont, PDFPage, rgb, StandardFonts, PDFImage } from 'pdf-lib';
import fs from 'fs/promises';
import { FormPdfWithData } from "@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface";
import { findApplicationStatusById } from '@/actions/applicationStatus/applicationStatus';
import { EquipmentForQualityControl, FormulationPlantsChecklist, InsectidesAndSampleDrawnParticulars, InspectionDetails, InternalAnalysis, MachineryEquipmentChecklist, PackagingAndProcessingEquipment, PackagingPlantAndEquipment, pesticidesFormulationDetails, PesticidesManufacturingInspectionReport, StaffDetails, TechnicalAndFormulationPlantChecklist, TechnicalPlantChecklist } from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { getVillageName, getMandalName, getDistrictName, formattedDate, formatPurposeText } from '@/components/utils/helpers';
import { savePdf } from '@/components/utils/getPdf';
import { setPdfInInspectionReport } from '../../seed/reports/inspectionReport';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { getSafeFilePath } from '@/actions/documents/uploadedImage';
import { stat } from 'fs/promises';
import sharp from 'sharp';
import imageSize from 'image-size';
import { SeasonalInspection } from '@/sharedinterfaces/seasonal/seasonalInspection.interface';
import { updateSeasonalInspectionWithInspectionDoc } from '@/actions/seasonal/seasonalInspections';

interface Document { id: string; key: string; url: string; name: string; label: string }

const processImage = async (filePath: string, pdfDoc: PDFDocument): Promise<PDFImage> => {
    await stat(filePath);
    const fileExtension = filePath.split('.').pop()?.toLowerCase();
    const buffer = await fs.readFile(filePath);
    const dimensions = imageSize(buffer);
    if (!dimensions.type || !['png', 'jpg', 'jpeg'].includes(dimensions.type)) {
        const convertedBuffer = await sharp(buffer).png().toBuffer();
        return await pdfDoc.embedPng(convertedBuffer);
    } else if (dimensions.type === 'png') {
        return await pdfDoc.embedPng(buffer);
    } else if (['jpg', 'jpeg'].includes(dimensions.type)) {
        return await pdfDoc.embedJpg(buffer);
    } else {
        throw new Error(`Unsupported image format: ${dimensions.type}`);
    }
};

const technicalPlantLabels: Record<string, string> = {
    controlConsole: 'Control console',
    feedTankForRawMaterial: 'Feed tank for raw material',
    reactors: 'Reactors',
    distillationTowers: 'Distillation towers',
    evaporators: 'Evaporators',
    condenserBoilerPlantSystem: 'Condenser / heat exchanger / boiler/ extinguisher plant / chilling system / steam plant',
    crystallizer: 'Crystallizer',
    centrifuge: 'Centrifuge',
    drier: 'Drier',
    phaseSeparator: 'Phase separator',
    extractor: 'Extractor',
    storageTank: 'Storage tank',
    processWaterTank: 'Process water tank',
    pipelinesWithColourCode: 'Pipelines with colour code',
    gasPlant: 'Gas plant',
};

const formulationsLabels: Record<string, string> = {
    feedingChannelChute: 'Feeding channel / Chute',
    jawCrusher: 'Jaw Crusher',
    rawMaterialFeedTank: 'Raw material feed tank',
    pulveriser: 'Pulveriser',
    blender: 'Blender',
    siever: 'Siever',
    bagFilter: 'Bag Filter',
    homogenizer: 'Homogenizer',
    ballMill: 'Ball mill',
    weighingMachine: 'Weighing machine',
    platformBalance: 'Platform balance',
    vesselWithStirrer: 'Vessel with stirrer',
    drier: 'Drier',
    coolingMachine: 'Cooling machine',
    sprayer: 'Sprayer',
    waterTankForLiquid: 'Water tank for liquid',
    filter: 'Filter',
}
const qcLabels: Record<string, string> = {
    analyticalWeighingBalance: 'Analytical weighing balance',
    hotAirOven: 'Hot air oven',
    refrigerator: 'Refrigerator',
    pHmeter: 'pH meter',
    spectroPhotometerOrColourimeter: 'Spectro photometer / Colourimeter',
    glc: 'GLC depending on the products analytical process as in the specification.',
    hplc: 'HPLC depending on the products analytical process as in the specification.',
    standardGlasswareChemicalRequirements: 'Standard glassware, chemical and general requirements for laboratory',
    pesticideRepository: 'Pesticide Repository',
    specificationOrBISStandard: 'Specification / BIS standard of the product to be manufactured / formulated',
    sieveShaker: 'Sieve shaker',
    fumeHood: 'Fume Hood',
    distilledWaterStill: 'Distilled water still',
    flashPointApparatus: 'Flash point apparatus',
    meltingPointApparatus: 'Melting point apparaturs',
    weighingBalance: 'Analytical weighing balance',
    oven: 'Hot air oven',
    phMeter: 'pH meter',
    spcMeter: 'Spectro photometer / Colourimeter',
    ghAnalyzer: 'GLC / HPLC depending on the products analytical process as in the specification.',
    labSGCR: 'Standard glassware, chemical and general requirements for laboratory',
    pestiRepo: 'Pesticide Repository',
    bismForm: 'Specification / BIS standard of the product to be manufactured / formulated',
    sieveshaker: 'Sieve shaker',
    distilPure: 'Distilled water still',
    fpApparatus: 'Flash point apparatus',
    mpApparatus: 'Melting point apparaturs',
}
const packingLabels: Record<string, string> = {
    packagingMachinery: 'Packaging machinery.',
    fillingMachineAutomaticOrSemiAutomatic: 'Filling machine (automatic / semi automatic)',
    weighingMachine: 'Weighing machine',
    baggingMachine: 'Bagging machine',
    sealingMachine: 'Sealing machine',
    labellingEquipment: 'Labeling equipment.',
    pMachinery: 'Packaging machinery.',
    fMachine: 'Filling machine (automatic / semi automatic)',
    wMachine: 'Weighing machine',
    bMachine: 'Bagging machine',
    sMachine: 'Sealing machine',
    lEquipment: 'Labeling equipment.',
}

export async function inspectionFormatForMfg(id: string, token: string, isSeasonal?: boolean, seasonalInspectionData?: SeasonalInspection) {
    try {
        const staff = await preAuthorizeStaff(token);
        const staffName = staff?.name;
        const staffDesignation = staff?.username?.split('_')[0] || '';
        const staffDistrict = staff?.username?.split('_')[1]
        const date = new Date();
        const formattedString = await formattedDate(date);
        const applicationStatus = isSeasonal ? null : await findApplicationStatusById(id, token);
        const verificationData = isSeasonal && seasonalInspectionData ? seasonalInspectionData?.inspectionData : applicationStatus ? JSON.parse(JSON.stringify(applicationStatus.verificationData)) : null;
        const detailsOfInstalled = verificationData?.saleInspectionDetails?.detailsOfInstalled ?? [];
        const minimumInfrastructure = verificationData?.saleInspectionDetails?.minimumInfrastructure ?? {};
        const technicalPlant = verificationData?.saleInspectionDetails?.minimumInfrastructureMachinery?.technicalPlant as Partial<TechnicalPlantChecklist> ?? {}
        const formulationPlant = verificationData?.saleInspectionDetails?.minimumInfrastructureMachinery?.formulationPlant as Partial<FormulationPlantsChecklist> ?? {}
        const equipmentForQualityControl = verificationData?.saleInspectionDetails?.equipmentForQualityControl as Partial<TechnicalAndFormulationPlantChecklist> ?? {}
        const technicalAndFormulationPlant = verificationData?.saleInspectionDetails?.technicalAndFormulationPlant as Partial<PackagingAndProcessingEquipment> ?? {}
        const pesticidesFormulationDetails = verificationData?.saleInspectionDetails?.pesticidesFormulationDetails as Partial<pesticidesFormulationDetails> ?? {}
        const formulationsMinimumInfrastructure = pesticidesFormulationDetails?.minimumInfrastructure as Partial<MachineryEquipmentChecklist> ?? {}
        const formulationsEpquipmentForQualityControl = pesticidesFormulationDetails?.epquipmentForQualityControl as Partial<EquipmentForQualityControl> ?? {}
        const formulationsPackagingPlantAndEquipment = pesticidesFormulationDetails?.packagingPlantAndEquipment as Partial<PackagingPlantAndEquipment> ?? {}
        const pesticidesTechnicalDetailsData = verificationData?.saleInspectionDetails?.pesticidesTechnicalDetails as Partial<pesticidesFormulationDetails> ?? {}
        const technicalMinimumInfrastructure = pesticidesTechnicalDetailsData?.minimumInfrastructure as Partial<MachineryEquipmentChecklist> ?? {}
        const technicalEpquipmentForQualityControl = pesticidesTechnicalDetailsData?.epquipmentForQualityControl as Partial<EquipmentForQualityControl> ?? {}
        const technicalPackagingPlantAndEquipment = pesticidesTechnicalDetailsData?.packagingPlantAndEquipment as Partial<PackagingPlantAndEquipment> ?? {}
        const internalAnalysis = verificationData?.saleInspectionDetails?.internalAnalysisList as unknown as InternalAnalysis[] ?? []
        const gatherPremises = verificationData?.saleInspectionDetails?.gatherPremises as Document[] | undefined;
        const expertStaffConnected = verificationData?.saleInspectionDetails?.expertStaffConnected as StaffDetails[] ?? []
        const responsiblePersonNominated = verificationData?.saleInspectionDetails?.responsiblePersonNominated as StaffDetails[] ?? []
        const insecticidesAndSampleDrawnParticulars = verificationData?.saleInspectionDetails?.insecticidesAndSampleDrawnParticulars as InsectidesAndSampleDrawnParticulars[] ?? []
        const detailsOfInspectingOfficer = verificationData?.saleInspectionDetails?.detailsOfInspectingOfficer as InspectionDetails[] ?? []
        const formatManpowerLabel = (key: string) => {
            const labels: Record<string, string> = {
                productionManager: 'Production Manager',
                qualityControlChemist: 'Quality Control Chemist',
                instrumentAndProcessControl: 'Instrument and Process Control Technician',
                securityPersonnel: 'Security Personnel',
                storeKeeper: 'Store Keeper',
                supervisor: 'Supervisor',
                maintenance: 'Maintenance Staff'
            };
            return labels[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).trim();
        };
        const detailsOfInspectingOfficerTableData = [
            ['S.No', 'Name of the inspector', 'Designation of the inspector', 'Recommendation of the inspecting officer'],
            ...detailsOfInspectingOfficer.map((item, index) => [
                (index + 1).toString(),
                item.inspectorName,
                item.inspectorDesignation,
                item.recommended ? 'Recommended for issues of License' : item.reason
            ])
        ]
        const samplesTableData = [
            ['S.No', 'Year', 'No.of inspections conducted by (DAO)',
                'No.of batches manufactured in technical',
                'No.of batches manufactured in formulation',
                'No.of samples drawn for technical by MAO',
                'No.of samples drawn for formulation by MAO',
                'No.of samples misbranded in technical',
                'No.of samples misbranded in formulation'
            ],
            ...insecticidesAndSampleDrawnParticulars?.map((item, index) => [
                (index + 1).toString(),
                item.year,
                item.numberOfInspectionsConductedByDAO,
                item.numberOfBatchesManufacturedTechnical,
                item.numberOfBatchesManufacturedFormulation,
                item.numberOfSamplesDrawnTechnical,
                item.numberOfSamplesDrawnFormulation,
                item.numberOfSamplesMisbrandedTechnical,
                item.numberOfSamplesMisbrandedFormulation
            ])
        ]
        const responsiblePersonTableData = [
            ['S.No', 'Name of responsible person', 'Father’s name', 'Qualification', 'Experience', 'Residential address'],
            ...responsiblePersonNominated?.map((item, index) => [
                (index + 1).toString(),
                item.name,
                item.fatherName,
                item.qualification,
                item.experience,
                item.residentialAddress
            ])
        ]
        const staffTableData = [
            ['S.No', 'Name of expert staff', 'Qualification', 'Experience', 'Residential address'],
            ...expertStaffConnected?.map((item, index) => [
                (index + 1).toString(),
                item.name,
                item.qualification,
                item.experience,
                item.residentialAddress
            ])
        ]
        // const internalAnalysisTableData = [
        //     ['S.No', 'Name of Biopesticides', 'Year', 'Frequency of Analysis', 'Analysis Results'],
        //     ...internalAnalysis?.map((item, index) => [
        //         (index + 1).toString(),
        //         item.nameOfBioPesticides,
        //         item.year,
        //         item.frequencyOfAnalysis,
        //         item.analysisResults
        //     ])
        // ]
        const technicalPackagingPlantAndEquipmentTableData = [
            ['S.No', 'Equipment', 'Availability'],
            ...Object.entries(technicalPackagingPlantAndEquipment).map(([key, value], index) => [
                (index + 1).toString(),
                packingLabels[key],
                value ? 'Yes' : 'No'
            ])
        ]

        const technicalEpquipmentForQualityControlTableData = [
            ['S.No', 'Equipment', 'Availability'],
            ...Object.entries(technicalEpquipmentForQualityControl).map(([key, value], index) => [
                (index + 1).toString(),
                qcLabels[key],
                value ? 'Yes' : 'No'
            ])
        ]

        const technicalMinimumInfrastructureTableData = [
            ['S.No', 'Equipment', 'Availability'],
            ...Object.entries(technicalMinimumInfrastructure).map(([key, value], index) => [
                (index + 1).toString(),
                formulationsLabels[key],
                value ? 'Yes' : 'No'
            ])
        ]

        const packingPlantEquipmentTableData = [
            ['S.No', 'Equipment', 'Availability'],
            ...Object.entries(formulationsPackagingPlantAndEquipment).map(([key, value], index) => [
                (index + 1).toString(),
                packingLabels[key],
                value ? 'Yes' : 'No'
            ])
        ]

        const formulationsEpquipmentForQualityControlTableData = [
            ['S.No', 'Equipment', 'Availability'],
            ...Object.entries(formulationsEpquipmentForQualityControl).map(([key, value], index) => [
                (index + 1).toString(),
                qcLabels[key],
                value ? 'Yes' : 'No'
            ])
        ]

        const formulationsMinimumInfrastructureTableData = [
            ['S.No', 'Equipment', 'Availability'],
            ...Object.entries(formulationsMinimumInfrastructure).map(([key, value], index) => [
                (index + 1).toString(),
                formulationsLabels[key],
                value ? 'Yes' : 'No'
            ])
        ]


        const packingTableData = [
            ['S.No', 'Equipment', 'Availability'],
            ...Object.entries(technicalAndFormulationPlant).map(([key, value], index) => [
                (index + 1).toString(),
                packingLabels[key],
                value ? 'Yes' : 'No'
            ])
        ]

        const qcTableData = [
            ['S.No', 'Equipment', 'Availability'],
            ...Object.entries(equipmentForQualityControl).map(([key, value], index) => [
                (index + 1).toString(),
                qcLabels[key],
                value ? 'Yes' : 'No'
            ])
        ]
        const formulationPlantTableData = [
            ['S.No', 'Equipment', 'Solid, DP, WG, SP, etc', 'WG/G', 'Liquid (EC, EW, SL)'],
            ...Object.entries(formulationPlant).map(([key], index) => [
                (index + 1).toString(),
                formulationsLabels[key],
                formulationPlant[key as keyof FormulationPlantsChecklist]?.solid ? 'R' : 'NR',
                formulationPlant[key as keyof FormulationPlantsChecklist]?.wgOrG ? 'R' : 'NR',
                formulationPlant[key as keyof FormulationPlantsChecklist]?.liquid ? 'R' : 'NR',
            ])
        ]

        const technicalPlantTableData = [
            ['Sr.No', 'Equipment', 'For Technical plant'],
            ...Object.entries(technicalPlant).map(([key, value], index) => [
                (index + 1).toString(),
                technicalPlantLabels[key],
                value ? 'R' : 'NR'
            ])
        ];

        // const infrastructureTableData = [
        //     ['Sr.No', 'Manpower', 'For Technical plant', 'For Formulation plant'],
        //     ...Object.entries(minimumInfrastructure).map(([key, item]: [string, any], index: number) => [
        //         (index + 1).toString(),
        //         key, // 'Manpower' type (e.g., 'productionManager')
        //         item?.technicalPlant ? 'R' : 'NR',
        //         item?.formulationPlant ? 'R' : 'NR'
        //     ])
        // ];

        const infrastructureTableData = [
            ['Sr.No', 'Manpower', 'For Technical plant', 'For Formulation plant'],
            ...Object.entries(minimumInfrastructure).map(([key, item]: [string, any], index: number) => [
                (index + 1).toString(),
                formatManpowerLabel(key),
                item?.technicalPlant ? 'R' : 'NR',
                item?.formulationPlant ? 'R' : 'NR'
            ])
        ];

        const installedTableData = [
            ['S.No', 'Formulation Type', 'Installed Capacity (KL/MTs)', 'APPCB Consent Capacity (KL/MTs)', 'Existing Production (KL/MTs)', 'Balance (KL/MTs)', 'Proposed Quantity to be manufactured (KL/MTs)', 'Remarks'],
            ...detailsOfInstalled?.map((item: any, index: number) => [
                (index + 1).toString(),
                item?.formulationType ?? '',
                item?.installedCapacity ?? '',
                item?.appcbConsentCapacity ?? '',
                item?.existingProduction ?? '',
                item?.balance ?? '',
                item?.proposedQuantity ?? '',
                item?.remarks ?? ''
            ])
        ];

        const saleInspectionDetails = verificationData?.saleInspectionDetails
        const pdfDoc = await PDFDocument.create()
        let page = pdfDoc.addPage([842, 595])
        let { width, height } = page.getSize()
        const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
        const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)
        const imageBytes = await fs.readFile("./public/assets/ap-logo-new.png")
        const image = await pdfDoc.embedPng(imageBytes)
        const tickMark = await fs.readFile('./public/assets/Check-2.png');
        const tickMarkBytes = await pdfDoc.embedPng(tickMark);
        let yPosition = height - 50
        const lineHeight = 22
        const marginBottom = 50
        const startX = 50

        const addNewPage = (): PDFPage => {
            page = pdfDoc.addPage([842, 595]); // Add a new page
            ({ width, height } = page.getSize()); // Update page dimensions
            yPosition = height - 50; // Set yPosition closer to the top of the page (leave a 50px margin)
            return page;
        };

        const formatAddress = (input: Address | Address[] | undefined): string | string[] => {
            if (!input) return "";

            const format = (address: Address): string => {
                return [
                    address.doorNo ? `D.No:-${address.doorNo}` : '',
                    address.location,
                    address.vtc ? getVillageName(address.district ?? "", address.mmc ?? "", address.vtc) : '',
                    address.mmc ? getMandalName(address.district ?? "", address.mmc) : '',
                    address.district ? getDistrictName(address.district) : '',
                    address.state ? address.state : 'Andhra Pradesh',
                    `Pin Code: ${address.pinCode}`
                ].filter(Boolean).join(", ");
            };

            if (Array.isArray(input)) {
                return input.map(addr => format(addr));
            } else {
                return format(input);
            }
        };

        const formatDate = async (date: string | number | Date): Promise<string> => {
            if (!date) return '';
            // Convert to Date object
            const validDate = new Date(date);

            // Check if the date is valid
            if (isNaN(validDate.getTime())) {
                throw new Error("Invalid date provided to formatDate");
            }

            // Extract day, month, and year
            const day = String(validDate.getDate()).padStart(2, '0'); // Ensures 2-digit day
            const month = String(validDate.getMonth() + 1).padStart(2, '0'); // Month is zero-based
            const year = validDate.getFullYear();

            return `${day}-${month}-${year}`; // Format as DD-MM-YYYY
        };

        const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth: number = width - 140) => {
            if (yPosition <= marginBottom) {
                addNewPage();
            }
            if (maxWidth) {
                const words = text.split(" ")
                let line = ""
                for (const word of words) {
                    const testLine = line + word + " "
                    const testWidth = font.widthOfTextAtSize(testLine, size)
                    if (testWidth > maxWidth) {
                        page.drawText(line, { x, y: yPosition, size, font })
                        yPosition -= lineHeight
                        line = word + " "
                    } else {
                        line = testLine
                    }
                }
                if (line.trim().length > 0) {
                    page.drawText(line, { x, y: yPosition, size, font })
                    yPosition -= lineHeight
                }
            } else {
                page.drawText(text, { x, y: yPosition, size, font })
                yPosition -= lineHeight
            }
        }
        const multipleImages = async (
            gatherPremises: { id: string; key: string; url: string; name: string; label: string }[],
            pdfDoc: PDFDocument
        ): Promise<PDFImage[]> => {
            const images: PDFImage[] = [];

            try {
                const photoItems = gatherPremises.filter(
                    (item) => item.key === "gatherPremises"
                );

                for (const photo of photoItems) {
                    try {
                        const safeFilePath = await getSafeFilePath(photo.url);
                        const processedImage = await processImage(safeFilePath, pdfDoc);
                        if (processedImage) images.push(processedImage);
                    } catch (error) {
                        console.error(`Error processing image ${photo.name}:`, error);
                    }
                }
            } catch (error) {
                console.error("Error generating inspection images:", error);
            }

            return images;
        };

        const drawMultipleImages = (images: PDFImage[]) => {
            if (!images || images.length === 0) return;

            const title = "Inspection Site Photos";
            const titleWidth = boldFont.widthOfTextAtSize(title, 14);

            for (let i = 0; i < images.length; i += 2) {
                addNewPage();

                // Page title
                page.drawText(title, {
                    x: width / 2 - titleWidth / 2,
                    y: height - 60,
                    size: 14,
                    font: boldFont,
                    color: rgb(0, 0, 0),
                });

                // Draw first image
                const firstImage = images[i];
                const imageWidth = width * 0.8;
                const imageHeight = height * 0.35;
                const marginX = (width - imageWidth) / 2;
                let y = height - 120;

                page.drawImage(firstImage, {
                    x: marginX,
                    y: y - imageHeight,
                    width: imageWidth,
                    height: imageHeight,
                });

                // Draw second image (if available)
                const secondImage = images[i + 1];
                if (secondImage) {
                    const secondY = y - imageHeight - 60;
                    page.drawImage(secondImage, {
                        x: marginX,
                        y: secondY - imageHeight,
                        width: imageWidth,
                        height: imageHeight,
                    });
                }
            }

            // Reset yPosition if needed
            yPosition = height - 40;
        };

        const drawSignatureBlock = (
            page: PDFPage,
            containerX: number,
            containerY: number,
            staffName: string,
            staffDesignation: string,
            date: string, // Expect a pre-formatted date string
            tickMarkBytes: any
        ): number => {
            const tickMarkWidth = 45;
            const tickMarkHeight = 45;
            const lineHeight = 22;

            if (containerY <= marginBottom + 50) {
                addNewPage();
                containerY = yPosition;
            }

            page.drawImage(tickMarkBytes, {
                x: containerX - 55, // Tick mark to the left of x: 400 (i.e., 400 - 55 = 345)
                y: containerY - tickMarkHeight + 5,
                width: tickMarkWidth,
                height: tickMarkHeight,
                opacity: 0.9,
            });

            page.drawText("Digitally Signed By Inspecting Officer", {
                x: containerX, // Keep at x: 400
                y: containerY,
                size: 14,
                font: regularFont,
            });
            page.drawText(`${staffName.toUpperCase()}, ${staffDesignation}`, {
                x: containerX, // Keep at x: 400
                y: containerY - lineHeight,
                size: 12,
                font: boldFont,
            });
            page.drawText(`Date : ${date}`, {
                x: containerX, // Keep at x: 400
                y: containerY - lineHeight * 2,
                size: 14,
                font: regularFont,
            });

            return containerY - lineHeight * 3;
        };
        const drawImage = () => {
            if (yPosition <= marginBottom + 50) addNewPage()
            page.drawImage(image, {
                x: (width - 50) / 2,
                y: height - 60,
                width: 50,
                height: 50,
            })
            yPosition -= 20
        }

        const drawImagePage = (image: PDFImage) => {
            addNewPage();
            page.drawText("Inspection Site Photo", {
                x: width / 2 - boldFont.widthOfTextAtSize("Inspection Site Photo", 14) / 2,
                y: yPosition,
                size: 14,
                font: boldFont,
                color: rgb(0, 0, 0),
            });
            yPosition -= 30;

            const border = 56.7;
            const imageHeight = height * 0.9;
            const maxImageWidth = width - 2 * border;
            const maxImageHeight = height - 2 * border - 30;

            const imageAspectRatio = image.width / image.height;
            let finalImageWidth = imageHeight * imageAspectRatio;
            let finalImageHeight = imageHeight;

            if (finalImageWidth > maxImageWidth) {
                finalImageWidth = maxImageWidth;
                finalImageHeight = maxImageWidth / imageAspectRatio;
            }

            const imageX = (width - finalImageWidth) / 2;
            const imageY = height - border - finalImageHeight;

            page.drawImage(image, {
                x: imageX,
                y: imageY,
                width: finalImageWidth,
                height: finalImageHeight,
            });

            yPosition = imageY - border;
        }

        const wrapText = (text: string, maxWidth: number, font: any, fontSize: number): string[] => {
            if (!text) return [];
            const cleanedText = text.replace(/\t/g, '').replace(/\n/g, ' ').replace(/\r/g, '').trim();
            let lines: string[] = [];
            let currentLine = '';

            const splitLongWord = (word: string, maxWidth: number): string[] => {
                const segments: string[] = [];
                let currentSegment = '';
                for (const char of word) {
                    const testSegment = currentSegment + char;
                    if (font.widthOfTextAtSize(testSegment, fontSize) > maxWidth) {
                        if (currentSegment) segments.push(currentSegment);
                        currentSegment = char;
                    } else {
                        currentSegment = testSegment;
                    }
                }
                if (currentSegment) segments.push(currentSegment);
                return segments;
            };

            const words = cleanedText.split(' ');
            for (const word of words) {
                if (font.widthOfTextAtSize(word, fontSize) > maxWidth) {
                    const segments = splitLongWord(word, maxWidth);
                    for (const segment of segments) {
                        const testLine = currentLine ? `${currentLine} ${segment}` : segment;
                        if (font.widthOfTextAtSize(testLine, fontSize) > maxWidth) {
                            if (currentLine) lines.push(currentLine.trim());
                            currentLine = segment;
                        } else {
                            currentLine = testLine;
                        }
                    }
                } else {
                    const testLine = currentLine ? `${currentLine} ${word}` : word;
                    if (font.widthOfTextAtSize(testLine, fontSize) > maxWidth) {
                        if (currentLine) lines.push(currentLine.trim());
                        currentLine = word;
                    } else {
                        currentLine = testLine;
                    }
                }
            }

            if (currentLine.trim()) lines.push(currentLine.trim());
            return lines;
        };

        const drawGroupedInspectionTable = (
            data: any[],
            x: number,
            initialY: number,
            page: PDFPage,
            width: number,
            height: number,
            regularFont: PDFFont,
            boldFont: PDFFont,
            addNewPage: () => PDFPage
        ): number => {
            const lineHeight = 14;
            const textSize = 12;
            const padding = 5;

            const colWidthSet = {
                sNo: 40,
                key1: 40,
                key: 200,
                keyWithoutKey1: 240,
                value: 300,
            };

            let currentY = initialY;
            let currentPage = page;

            // Helper: Draw empty S.No cell (for alignment)
            const drawEmptySNoCell = (y: number, rowHeight: number) => {
                currentPage.drawRectangle({
                    x,
                    y: y - rowHeight,
                    width: colWidthSet.sNo,
                    height: rowHeight,
                    borderWidth: 1,
                    borderColor: rgb(0, 0, 0),
                });
            };

            // Helper: Draw a single sub-row (returns height used)
            const drawSubRow = (subRow: any, y: number): number => {
                const hasKey1 = !!subRow.key1;
                const keyW = hasKey1 ? colWidthSet.key : colWidthSet.keyWithoutKey1;

                const keyLines = wrapText(subRow.key, keyW - 10, regularFont, textSize);
                const valueLines = subRow.value
                    ? wrapText(subRow.value.toString(), colWidthSet.value - 10, regularFont, textSize)
                    : [];

                const rowHeight = Math.max(keyLines.length, valueLines.length, 1) * lineHeight + padding * 2;

                // 1. Draw empty S.No cell for alignment
                drawEmptySNoCell(y, rowHeight);

                let xPos = x + colWidthSet.sNo;

                // 2. Optional key1 column (e.g., "a)")
                if (hasKey1) {
                    currentPage.drawRectangle({ x: xPos, y: y - rowHeight, width: colWidthSet.key1, height: rowHeight, borderWidth: 1, borderColor: rgb(0, 0, 0) });
                    currentPage.drawText(subRow.key1 ?? '', { x: xPos + 5, y: y - 12, size: textSize, font: regularFont });
                    xPos += colWidthSet.key1;
                }

                // 3. Key column
                const actualKeyWidth = hasKey1 ? colWidthSet.key : colWidthSet.keyWithoutKey1;
                currentPage.drawRectangle({ x: xPos, y: y - rowHeight, width: actualKeyWidth, height: rowHeight, borderWidth: 1, borderColor: rgb(0, 0, 0) });
                keyLines.forEach((line: string, i: number) => {
                    currentPage.drawText(line, { x: xPos + 5, y: y - 12 - i * lineHeight, size: textSize, font: regularFont });
                });

                xPos += actualKeyWidth;

                // 4. Value column
                currentPage.drawRectangle({ x: xPos, y: y - rowHeight, width: colWidthSet.value, height: rowHeight, borderWidth: 1, borderColor: rgb(0, 0, 0) });
                if (subRow.value) {
                    valueLines.forEach((line: string, i: number) => {
                        currentPage.drawText(line, { x: xPos + 5, y: y - 12 - i * lineHeight, size: textSize, font: regularFont });
                    });
                }

                return rowHeight;
            };

            data.forEach((row) => {
                // --- Draw Main Row (with number) ---
                const mainKeyLines = wrapText(row.key, colWidthSet.keyWithoutKey1 - 10, regularFont, textSize);
                const mainValueLines = row.value ? wrapText(row.value.toString(), colWidthSet.value - 10, regularFont, textSize) : [];
                const mainRowHeight = Math.max(mainKeyLines.length, mainValueLines.length, 1) * lineHeight + padding * 2;

                if (currentY - mainRowHeight < marginBottom) {
                    currentPage = addNewPage();
                    currentY = height - 30;
                }

                // Draw S.No with number
                currentPage.drawRectangle({
                    x,
                    y: currentY - mainRowHeight,
                    width: colWidthSet.sNo,
                    height: mainRowHeight,
                    borderWidth: 1,
                    borderColor: rgb(0, 0, 0),
                });
                currentPage.drawText(row.number, { x: x + 5, y: currentY - 12, size: textSize, font: regularFont });

                // Draw main key
                let xPos = x + colWidthSet.sNo;
                currentPage.drawRectangle({
                    x: xPos,
                    y: currentY - mainRowHeight,
                    width: colWidthSet.keyWithoutKey1,
                    height: mainRowHeight,
                    borderWidth: 1,
                    borderColor: rgb(0, 0, 0),
                });
                mainKeyLines.forEach((line: string, i: number) => {
                    currentPage.drawText(line, { x: xPos + 5, y: currentY - 12 - i * lineHeight, size: textSize, font: regularFont });
                });

                // Draw main value
                xPos += colWidthSet.keyWithoutKey1;
                currentPage.drawRectangle({
                    x: xPos,
                    y: currentY - mainRowHeight,
                    width: colWidthSet.value,
                    height: mainRowHeight,
                    borderWidth: 1,
                    borderColor: rgb(0, 0, 0),
                });
                if (row.value) {
                    mainValueLines.forEach((line: string, i: number) => {
                        currentPage.drawText(line, { x: xPos + 5, y: currentY - 12 - i * lineHeight, size: textSize, font: regularFont });
                    });
                }

                currentY -= mainRowHeight;

                // --- Draw Sub-rows (one by one, with blank S.No) ---
                if (row.subRows && Array.isArray(row.subRows)) {
                    row.subRows.forEach((subRow: any) => {
                        const subHeight = drawSubRow(subRow, currentY); // This now draws empty S.No + content
                        currentY -= subHeight;

                        // Page break check for next sub-row
                        if (currentY < marginBottom + 50) { // some buffer
                            currentPage = addNewPage();
                            currentY = height - 30;
                        }
                    });
                }
            });

            return currentY;
        };

        const tgm = saleInspectionDetails?.sourceProcurementOfTGM
        const hasUnitAdequate = saleInspectionDetails?.hasUnitAdequate
        const airDate = await formatDate(saleInspectionDetails?.airDateOfValidity ?? '')
        const waterDate = await formatDate(saleInspectionDetails?.waterDateOfValidity ?? '')
        const hazardous = await formatDate(saleInspectionDetails?.hazardousWasteDateOfValidity ?? '')
        const hasUnitApplied = saleInspectionDetails?.hasUnitApplied
        const securingALicense = saleInspectionDetails?.securingALicense
        const basicDetails = saleInspectionDetails?.basicDetails
        const inspectionData1 = [
            { number: "1", key: "Name of the manufacturing unit", value: `${saleInspectionDetails?.nameOfManufacturingUnit}` },
            {
                number: "2",
                key: "Location/Address of the unit",
                value: formatAddress(saleInspectionDetails?.siteAddress) || 'N/A'
            },
            {
                number: "3",
                key: "Purpose of Inspection",
                value: saleInspectionDetails?.purposeOfInspection === 'OTHERS' ? saleInspectionDetails?.otherPurposeOfInspection : formatPurposeText(saleInspectionDetails?.purposeOfInspection) || 'N/A'
            },
            {
                number: "4",
                subRows: [
                    { key: "Is the Unit registered with DGT/Department of Industries & Commerce?", value: saleInspectionDetails?.unitRegister?.isUnitRegistered ? "Yes" : "No" },
                    { key: "If so, the Number and Year of Registration", value: saleInspectionDetails.unitRegister.registrationNumber ? `${saleInspectionDetails.unitRegister.registrationNumber}, ${saleInspectionDetails.unitRegister.yearOfRegistration}` : 'N/A' }
                ],
            },
            {
                number: "5", key: "Is the Unit certified by the Authority under Factories Act ?", value: saleInspectionDetails?.isUnitCertifiedByAuthority ? "Yes" : "No"

            },

            { number: "6", key: "Infrastructural Facilities:", value: "" },
            {
                number: "(a)",
                subRows: [
                    { key1: "(i)", key: "Whether sufficient provisions have been made for storage of raw material and finished products of EC, WP, DP, Weedicides etc separately.", value: saleInspectionDetails?.whetherSufficientProvisions ? "Yes" : "No" },
                    { key1: "(ii)", key: "Has the Unit separate sheds and machinery required for the formulation of EC, WP, DP, Weedicides etc ?", value: saleInspectionDetails?.hasUnitSeparate ? "Yes" : "No" },
                    { key1: "(iii)", key: "Is the machinery in working order ?", value: saleInspectionDetails?.isMachineryWorking ? "Yes" : "No" },
                ],
            },
            {
                number: "(b)", key: "Details of Machinery(List to be attached)", value: '',
                subRows: [
                    { key1: "(i) ", key: "For EC formulation", value: saleInspectionDetails?.detailsOfMachinery?.ecFormulation.isRequiredMachinery ? "Yes" : "No" },
                    { key1: "(ii) ", key: "For DP formulation", value: saleInspectionDetails?.detailsOfMachinery?.dpFormulation.isRequiredMachinery ? "Yes" : "No" },
                    { key1: "(iii) ", key: "For WP formulation", value: saleInspectionDetails?.detailsOfMachinery?.wpFormulation.isRequiredMachinery ? "Yes" : "No" },
                    { key1: "(iv) ", key: "For Weedicides", value: saleInspectionDetails?.detailsOfMachinery?.weedicides.isRequiredMachinery ? "Yes" : "No" },
                    { key1: "(v) ", key: "For any other", value: saleInspectionDetails?.detailsOfMachinery?.other.isRequiredMachinery ? "Yes" : "No" },


                ]
            },
            {
                number: "7", key: "Is the Laboratory equipped as per ISI requirements (List of equipments to be given", value: ''
            }
        ], inspectionData2 = [

            {
                number: "8",
                key: "Internal analysis of pesticides carried out:",
                value: '',
                subRows: internalAnalysis && internalAnalysis.length > 0
                    ? internalAnalysis.flatMap((item, index) => {
                        const letter = String.fromCharCode(97 + index);
                        return [
                            { key1: "(i)", key: "Year", value: item.year || '-' },
                            { key1: "(ii)", key: "Name(s) of product(s)", value: item.nameOfBioPesticides || '-' },
                            { key1: "(iii)", key: "Frequency of Analysis of different chemicals and their results", value: item.frequencyOfAnalysis || '-' },
                        ];
                    })
                    : [{ key: "No data available", value: "" }]
            },
            { number: "9", key: "Whether Bathroom/Toilet facilities have been provided at the site", value: saleInspectionDetails?.whetherBathRoomFacility ? "Yes" : "No" },
            {
                number: "10",
                key: "Has the Unit made adequate arrangements for fire-fighting devices ?",
                value: saleInspectionDetails?.unitMade?.hasUnitMade ? "Yes" : "No",
                subRows: [
                    { key: "If yes, details of systems provided.", value: saleInspectionDetails?.unitMade?.unitDescription ?? 'N/A' }
                ],
            },
            { number: "11", key: "Details of arrangements made for discharge of dust particles, fumes, effluents etc. If yes, details of systems provided.", value: saleInspectionDetails?.arrangements?.detailsOfArrangements ? saleInspectionDetails?.arrangements?.arrangementDetails : 'NO' },
        ]
        const inspectionData3 = [

            { number: "14", key: "Are they doing any contract formulation ? If yes, for whom and for which items.", value: saleInspectionDetails?.anyContractFormulation ? saleInspectionDetails?.contractDescription : 'NO' },
            { number: "15", key: "Are the products manufactured by the Unit marketed by any other agency? If so, name & address thereof.", value: saleInspectionDetails?.areProductsManufactured ? `${saleInspectionDetails?.nameOfAgency}, ${saleInspectionDetails?.addressOfAgency}` : 'NO' },
            {
                number: "16",
                key: "Source of procurement of TGM (Technical Grade Material)",
                subRows: [
                    { key: "Quality assurance for TGM (Technical Grade Material):", value: "" },
                    { key1: "i)", key: "Testing facilities for TGM", value: `${tgm?.testingFacilityOfTGM}` },
                    { key1: "ii)", key: "No. of tests carried out for TGM", value: `${tgm?.noOfTestsCarriedOut}` },
                    { key1: "iii)", key: "Frequency of tests.", value: `${tgm?.frequencyTests}` },

                ],
            },
            {
                number: "17",
                 key: "Quantity of pesticides (product-wise) formulated (attach list) during the period", value: `${formattedDate(saleInspectionDetails?.periodFrom)} to ${formattedDate(saleInspectionDetails?.periodTo)}`,
        
            },
            {
                number: "18",
                 key: "Has the Unit adequate & proper facilities like:):", 
                 value: "",
                subRows: [
                    { key1: "a)", key: "Sufficient area for formulation & storage.", value: hasUnitAdequate?.isSufficientArea ? "Yes" : "No" },
                    { key1: "b)", key: "Separate sections for liquid/ power/ granules/ herbicides.", value: hasUnitAdequate?.isSeparatedSections ? "Yes" : "No" },
                    { key1: "c)", key: "Vessels fitted with stirrers, filter, storage tanks for solvents for liquid formulation", value: hasUnitAdequate?.isVesselsFitted ? "Yes" : "No" },
                    { key1: "d)", key: "Filling & packing lines for powder, WP formulation, grinding mill Pulverizer, jet mill etc with blenders.", value: hasUnitAdequate?.packingLines ? "Yes" : "No" },
                    { key1: "e)", key: "Filling & sealing line for formulation and granules, granulated plant with accessories.", value: hasUnitAdequate?.sealingLines ? "Yes" : "No" },
                    { key1: "f)", key: "Sufficient technical manpower (Details).", value: hasUnitAdequate?.sufficientTechnicalManPower ? "Yes" : "No" },

                ],
            },
            { number: "19", key: "How are the used containers/ packing and washing disposed off?", value: saleInspectionDetails?.howAreContainersStored ? 'YES' : 'NO' },
            { number: "20", key: "Is drinking water facility sufficient for the workers at the factory premises ?", value: saleInspectionDetails?.isDrinkingWater ? 'YES' : 'NO' },
            { number: "21", key: "Are the workers being trained in safety measures and handling of savory equipments etc?", value: saleInspectionDetails?.areWorkersTrained ? 'YES' : 'NO' },
            { number: "22", key: "Has the Unit provided protective clothing to the workers? Detail of protective clothing & respiratory devices being used.", value: saleInspectionDetails?.hasUnitProvidedClothing ? saleInspectionDetails?.protectiveClothingDetails : 'NO' },
            { number: "23", key: "Has the Unit made arrangements for adequate power supply (Electricity).", value: saleInspectionDetails?.hasUnitMadeArrangements ? 'YES' : 'NO' },
            { number: "24", key: "Has the firm valid Air/Water/Hazardous waste authorisations/consents from Pollution Control Board, AP? If so, the dates of their validity.", value: saleInspectionDetails?.hasFirmValidated ? 'YES' : 'NO' },
            ...(saleInspectionDetails?.hasFirmValidated ? [{
                number: "",
                subRows: [
                    { key1: "1)", key: "Air Consent Validity", value: airDate || 'N/A' },
                    { key1: "2)", key: "Water Consent Validity", value: waterDate || 'N/A' },
                    { key1: "3)", key: "Hazardous Waste Authorization Validity", value: hazardous || 'N/A' },
                ],
            }] : []),
            {
                number: "25",
                 key: "Has the Unit applied for", value: "",
                subRows: [
                    {
                        key1: "a)",
                        key: "Registration of new products to the Registration Committee, Ministry of Agriculture, Govt. of India. If so, No. & date of application",
                        value: hasUnitApplied?.registrationOfNewProducts
                            ? `${hasUnitApplied.applicationNumber || ''}, ${hasUnitApplied.dateOfValidity ? await formatDate(hasUnitApplied.dateOfValidity) : ''}`.trim() || 'N/A'
                            : 'NO'
                    },
                    {
                        key1: "b)",
                        key: "Securing a licence to manufacture and sale to the Licensing Officer notified/appointed by the State other than Andhra Pradesh. If so, name of the State.",
                        value: securingALicense?.securingLicense ? 'YES' : 'NO'
                    },
                    // Conditional sub-rows only if securingLicense is true
                    ...(securingALicense?.securingLicense
                        ? [
                            { key1: "1)", key: "Manufacturing State(s)", value: Array.isArray(securingALicense.manufacturingState) ? securingALicense.manufacturingState.join(', ') : securingALicense.manufacturingState || 'N/A' },
                            { key1: "2)", key: "Selling State(s)", value: Array.isArray(securingALicense.sellingState) ? securingALicense.sellingState.join(', ') : securingALicense.sellingState || 'N/A' }
                        ]
                        : [])
                ]
            },
            {
                number: "26",
                subRows: [
                    { key1: "a)", key: "Are the medical facilities available in the factory premises?", value: basicDetails?.areMedicalFacilities ? 'YES' : "NO" },
                    { key1: "b)", key: "Has the Unit ISI standard book on symptoms of poisoning and treatment?", value: basicDetails?.hasUnitStandard ? 'YES' : "NO" },
                    { key1: "c)", key: "Are the workers being examined medically periodically? If yes, at what intervals", value: basicDetails?.areWorkersExamined ? `${basicDetails.atWhatIntervals}` : 'NO' },
                    { key1: "d)", key: "Is the Unit maintaining sickness record of its employees", value: basicDetails?.isUnitMaintaining ? 'YES' : "NO" },
                    { key1: "e)", key: "Number of persons affected by the pesticides within three years.", value: basicDetails?.numberOfPersonsAffected },
                    { key1: "f)", key: "Is the medical expert of the Unit familiar with pesticide poisoning?", value: basicDetails?.isMedicalExpert ? 'YES' : "NO" },
                    { key1: "g)", key: "Name of Medical Officer with qualification.", value: `${basicDetails?.detailsOfMedicalOfficer?.name}, ${basicDetails?.detailsOfMedicalOfficer?.qualification}` },
                    { key1: "h)", key: "How far his clinic is situated.", value: basicDetails?.howClinicSituated },
                    { key1: "i)", key: "What are the arrangements to take the patient to the doctor, if doctor is part-time?", value: basicDetails?.arrangements },
                    { key1: "j)", key: "Are the antidotes readily available and facilities for first aid measures including artificial respiration?.", value: basicDetails?.areAntidotesReadily ? 'YES' : "NO" },
                ],
            },
            {
                number: "27",
                key: "Name and designation of the Inspecting Officer(s)",
                value: "",
                subRows: detailsOfInspectingOfficer && detailsOfInspectingOfficer.length > 0
                    ? detailsOfInspectingOfficer.map((item, index) => {
                        const officerLabel = String.fromCharCode(97 + index); // (a), (b), (c)...
                        return {
                            key1: `(${officerLabel})`,   // This creates the indented (a), (b) label
                            key: "Name and designation of the Inspecting Officer(s)",                     // No repeated text here
                            value: `${item.inspectorName || '-'}, ${item.inspectorDesignation || '-'}`
                        };
                    })
                    : [{ key1: "", key: "No inspecting officers recorded.", value: "" }]
            },

            {
                number: "28",
                key: "Recommendation of the inspecting officer",
                value: "",
                subRows: detailsOfInspectingOfficer && detailsOfInspectingOfficer.length > 0
                    ? detailsOfInspectingOfficer.map((item, index) => {
                        const officerLabel = String.fromCharCode(97 + index); // (a), (b), (c)...
                        return {
                            key1: `(${officerLabel})`,
                            key: "Recommendation of the inspecting officer",
                            value: item.recommended
                                ? 'Recommended for issues of License'
                                : (item.reason || 'Not recommended')
                        };
                    })
                    : [{ key1: "", key: "No recommendation available.", value: "" }]
            },

        ];

        const drawTable = (
            startY: number,
            tableData: any[][],
            regularFont: any,
            boldFont: any,
            columnWidths: number[]
        ) => {
            let currentY = startY;

            // Separate headers and rows
            const [headers, ...rows] = tableData;

            // Calculate row heights dynamically based on wrapped text
            const calculateRowHeight = (row: any[]) =>
                Math.max(...row.map((cell, colIndex) =>
                    wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 12).length
                )) * lineHeight;

            const headerHeight = calculateRowHeight(headers);
            const rowHeights = rows.map(row => calculateRowHeight(row));

            const tableWidth = columnWidths.reduce((sum, w) => sum + w, 0);

            // Helper function to draw headers
            const drawHeaders = (y: number) => {
                // Draw horizontal line at the top of the header row
                page.drawLine({
                    start: { x: startX, y },
                    end: { x: startX + tableWidth, y },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });
                let xOffset = 50;
                headers.forEach((header, colIndex) => {
                    const wrappedLines = wrapText(header?.toString(), columnWidths[colIndex] - 10, boldFont, 12);
                    let textY = y - 15;

                    wrappedLines.forEach(line => {
                        page.drawText(line, {
                            x: xOffset + 5,
                            y: textY,
                            size: 12,
                            font: boldFont,
                            color: rgb(0, 0, 0),
                        });
                        textY -= lineHeight; // Move text position for next line
                    });

                    // Draw vertical line (column separator)
                    page.drawLine({
                        start: { x: xOffset, y },
                        end: { x: xOffset, y: y - headerHeight },
                        thickness: 0.5,
                        color: rgb(0, 0, 0),
                    });

                    xOffset += columnWidths[colIndex];
                });

                // Draw the final vertical line for the last column
                page.drawLine({
                    start: { x: xOffset, y },
                    end: { x: xOffset, y: y - headerHeight },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });

                return y - headerHeight; // Return updated Y position
            };
            // Draw headers for the initial table
            currentY = drawHeaders(currentY);

            // Draw table row by row, ensuring proper pagination
            let rowIndex = 0;
            while (rowIndex < rows.length) {
                // If current row does not fit on the current page, add a new page and draw headers
                if (currentY - rowHeights[rowIndex] < marginBottom) {
                    // Draw bottom horizontal line
                    page.drawLine({
                        start: { x: startX, y: currentY },
                        end: { x: startX + tableWidth, y: currentY },
                        thickness: 0.5,
                        color: rgb(0, 0, 0),
                    });

                    addNewPage();
                    currentY = drawHeaders(yPosition); // Draw headers on the new page
                }

                // Draw horizontal line (row separator)
                page.drawLine({
                    start: { x: startX, y: currentY },
                    end: { x: startX + tableWidth, y: currentY },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });

                // Draw row content
                let xOffset = startX;
                rows[rowIndex].forEach((cell, colIndex) => {
                    const wrappedLines = wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 12);
                    let textY = currentY - 15;

                    wrappedLines.forEach(line => {
                        page.drawText(line, {
                            x: xOffset + 5,
                            y: textY,
                            size: 12,
                            font: regularFont,
                            color: rgb(0, 0, 0),
                        });
                        textY -= lineHeight; // Move text position for next line
                    });

                    // Draw vertical line (column separator)
                    page.drawLine({
                        start: { x: xOffset, y: currentY },
                        end: { x: xOffset, y: currentY - rowHeights[rowIndex] },
                        thickness: 0.5,
                        color: rgb(0, 0, 0),
                    });

                    xOffset += columnWidths[colIndex];
                });

                // Draw the final vertical line for the last column
                page.drawLine({
                    start: { x: xOffset, y: currentY },
                    end: { x: xOffset, y: currentY - rowHeights[rowIndex] },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });

                // Move Y position for the next row
                currentY -= rowHeights[rowIndex];
                rowIndex++;
            }

            // Draw bottom horizontal line
            page.drawLine({
                start: { x: startX, y: currentY },
                end: { x: startX + tableWidth, y: currentY },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            yPosition = currentY - 20;
        };

        const hasAnyEquipment = (obj: Partial<Record<string, boolean>> | undefined): boolean => {
            if (!obj || typeof obj !== 'object') return false;
            return Object.values(obj).some(value => value === true);
        };

        // Check if ANY technical section has data
        const hasTechnicalData =
            hasAnyEquipment(technicalMinimumInfrastructure) ||
            hasAnyEquipment(technicalEpquipmentForQualityControl) ||
            hasAnyEquipment(technicalPackagingPlantAndEquipment);
        const hasFormulationData =
            hasAnyEquipment(formulationsMinimumInfrastructure) ||
            hasAnyEquipment(formulationsEpquipmentForQualityControl) ||
            hasAnyEquipment(formulationsPackagingPlantAndEquipment);

        drawImage();
        drawText("GOVERNMENT OF ANDHRA PRADESH", width / 2 - boldFont.widthOfTextAtSize("GOVERNMENT OF ANDHRA PRADESH", 12) / 2, 12, boldFont)
        drawText("DEPARTMENT OF AGRICULTURE", width / 2 - boldFont.widthOfTextAtSize("DEPARTMENT OF AGRICULTURE", 12) / 2, 12, boldFont)
        drawText("PROFORMA FOR INSPECTION OF PESTICIDE MANUFACTURING UNIT", width / 2 - boldFont.widthOfTextAtSize("PROFORMA FOR INSPECTION OF PESTICIDE MANUFACTURING UNIT", 12) / 2, 12, boldFont)
        yPosition = drawGroupedInspectionTable(
            inspectionData1,
            35,
            yPosition,
            page,
            width,
            height,
            regularFont,
            boldFont,
            addNewPage
        );
        yPosition -= 20
        // drawText('7.Is the Laboratory equipped as per ISI requirements (List of equipments to be given)', 65, 14, boldFont)
        if (pesticidesFormulationDetails && hasFormulationData) {
            drawText('Pesticide Formulations Machinery details', 65, 14, boldFont)
            if (hasAnyEquipment(formulationsMinimumInfrastructure)) {
                drawText('Minimum infrastructure with respect to machinery and equipment', 80, 14, boldFont)
                drawTable(yPosition, formulationsMinimumInfrastructureTableData, regularFont, boldFont, [50, 250, 200]);
                yPosition -= 20
            }
            if (hasAnyEquipment(formulationsEpquipmentForQualityControl)) {
                drawText('Equipment for Quality Control', 80, 14, boldFont)
                drawTable(yPosition, formulationsEpquipmentForQualityControlTableData, regularFont, boldFont, [50, 250, 200]);
                yPosition -= 20
            }
            if (hasAnyEquipment(formulationsPackagingPlantAndEquipment)) {
                drawText('Packaging Plant and Equipment', 80, 14, boldFont)
                drawTable(yPosition, packingPlantEquipmentTableData, regularFont, boldFont, [50, 250, 200]);
                yPosition -= 20
            }
        }
        if (pesticidesTechnicalDetailsData && hasTechnicalData) {
            drawText('Pesticide Technical details', 65, 14, boldFont);
            yPosition -= 20; // spacing after main heading

            if (hasAnyEquipment(technicalMinimumInfrastructure)) {
                drawText('Minimum infrastructure with respect to machinery and equipment', 80, 14, boldFont);
                drawTable(yPosition, technicalMinimumInfrastructureTableData, regularFont, boldFont, [50, 250, 200]);
                yPosition -= 20;
            }

            if (hasAnyEquipment(technicalEpquipmentForQualityControl)) {
                drawText('Equipment for Quality Control', 80, 14, boldFont);
                drawTable(yPosition, technicalEpquipmentForQualityControlTableData, regularFont, boldFont, [50, 250, 200]);
                yPosition -= 20;
            }

            if (hasAnyEquipment(technicalPackagingPlantAndEquipment)) {
                drawText('Packaging Plant and Equipment', 80, 14, boldFont);
                drawTable(yPosition, technicalPackagingPlantAndEquipmentTableData, regularFont, boldFont, [50, 250, 200]);
                yPosition -= 20;
            }
        }
        yPosition = drawGroupedInspectionTable(
            inspectionData2,
            35,
            yPosition,
            page,
            width,
            height,
            regularFont,
            boldFont,
            addNewPage
        );
        yPosition -= 20
        drawText('12.Expert staff connected with the manufacturing:', 65, 14, boldFont)
        drawTable(yPosition, staffTableData, regularFont, boldFont, [50, 200, 100, 100, 250])
        yPosition -= 20
        drawText('13.Responsible Person nominated:', 65, 14, boldFont)
        drawTable(yPosition, responsiblePersonTableData, regularFont, boldFont, [50, 200, 100, 100, 100, 150])
        yPosition -= 20
        yPosition = drawGroupedInspectionTable(
            inspectionData3,
            35,
            yPosition,
            page,
            width,
            height,
            regularFont,
            boldFont,
            addNewPage
        );
        yPosition -= 20;
        // drawText("27.Details of Inspecting officer", 65, 14, boldFont);
        // drawTable(yPosition, detailsOfInspectingOfficerTableData, regularFont, boldFont, [50, 200, 150, 200])
        yPosition -= 20
        drawText("Inspections and sample drawn particulars", 65, 14, boldFont);
        drawTable(yPosition, samplesTableData, regularFont, boldFont, [50, 100, 85, 85, 85, 85, 85, 85, 85])
        yPosition -= 20;
        //Is the Laboratory equipped as per ISI requirements (List of equipments to be given)
        // if (internalAnalysis) {
        //     drawText('Internal analysis of pesticides carried out:', 65, 14, boldFont)
        //     // drawTable(yPosition, internalAnalysisTableData, regularFont, boldFont, [50, 200, 100, 150, 200]);
        //     yPosition -= 20
        // }
        // drawText('Expert staff connected with the manufacturing:', 65, 14, boldFont)
        // drawTable(yPosition, staffTableData, regularFont, boldFont, [50, 200, 100, 100, 250])
        // yPosition -= 20
        // drawText('Responsible Person nominated:', 65, 14, boldFont)
        // drawTable(yPosition, responsiblePersonTableData, regularFont, boldFont, [50, 200, 100, 100, 100, 150])
        // yPosition -= 20
        // drawText("Inspections and sample drawn particulars", 65, 14, boldFont);
        // drawTable(yPosition, samplesTableData, regularFont, boldFont, [50, 100, 85, 85, 85, 85, 85, 85, 85])
        // yPosition -= 20;
        // drawText("Details of Inspecting officer", 65, 14, boldFont);
        // drawTable(yPosition, detailsOfInspectingOfficerTableData, regularFont, boldFont, [50, 200, 150, 200])
        // yPosition -= 20;
        // drawText("Digitally Signed By Inspecting Officer", 500);
        // drawText(`${staffName.toUpperCase()}, ${staffDesignation}`, 500, 12, boldFont)
        // drawText(`Date : ${formattedDate(date)}`, 500);
        // yPosition = drawSignatureBlock(page, 400, yPosition, staffName, staffDesignation, formattedString, tickMarkBytes);


        //Details of Installed, Utilized and Available Production Capacities in the Manufacturing Unit section

        if (detailsOfInstalled && detailsOfInstalled.length > 0) {
            drawText("Details of Installed, Utilized and Available Production Capacities in the Manufacturing Unit", 65, 14, boldFont);
            drawTable(yPosition, installedTableData, regularFont, boldFont, [50, 150, 100, 100, 90, 90, 100, 100]);
        }
        yPosition -= 20
        yPosition = drawSignatureBlock(page, 420, yPosition, staffName, staffDesignation, formattedString, tickMarkBytes);
        // drawText("Digitally Signed By Inspecting Officer", 500);
        // drawText(`${staffName.toUpperCase()}, ${staffDesignation}`, 500, 12, boldFont)
        // drawText(`Date : ${formattedDate(date)}`, 500);
        // yPosition = drawSignatureBlock(page, 400, yPosition, staffName, staffDesignation, formattedString, tickMarkBytes);
        addNewPage();
        drawText("The minimum infrastructure to be created by the manufacturers of pesticides and their formulations :", 65, 14, boldFont);
        if (Object.keys(minimumInfrastructure).length > 0) {
            drawText("1. The minimum infrastructure with respect to manpower shall be as under", 65, 14, boldFont);

            const formatManpowerLabel = (key: string) =>
                key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).trim();

            const infrastructureTableData = [
                ['Sr.No', 'Manpower', 'For Technical plant', 'For Formulation plant'],
                ...Object.entries(minimumInfrastructure).map(([key, item]: [string, any], index: number) => [
                    (index + 1).toString(),
                    formatManpowerLabel(key),
                    item?.technicalPlant ? 'R' : 'NR',
                    item?.formulationPlant ? 'R' : 'NR'
                ])
            ];

            drawTable(yPosition, infrastructureTableData, regularFont, boldFont, [50, 220, 150, 150]);
            yPosition -= 30; // extra spacing
        }
        yPosition -= 20
        drawText("2. Minimum infrastructure with respect to machinery & equipment", 65, 14, boldFont);
        if (technicalPlant) {
            drawText("For technical plant", 80, 14, boldFont);
            drawTable(yPosition, technicalPlantTableData, regularFont, boldFont, [50, 250, 200])
            yPosition -= 20
        }
        if (formulationPlant) {
            drawText("For Formulation plant", 80, 14, boldFont);
            drawTable(yPosition, formulationPlantTableData, regularFont, boldFont, [50, 250, 100, 100, 100])
            yPosition -= 20
        }
        drawText("3. Equipment for quality control laboratory", 65, 14, boldFont);
        drawTable(yPosition, qcTableData, regularFont, boldFont, [50, 250, 200])
        yPosition -= 20
        drawText("4. Packaging plant and equipment", 65, 14, boldFont);
        drawTable(yPosition, packingTableData, regularFont, boldFont, [50, 250, 200])
        yPosition -= 20
        // drawText("Digitally Signed By Inspecting Officer", 500);
        // drawText(`${staffName.toUpperCase()}, ${staffDesignation}`, 500, 12, boldFont)
        // drawText(`Date : ${formattedDate(date)}`, 500);
        yPosition = drawSignatureBlock(page, 420, yPosition, staffName, staffDesignation, formattedString, tickMarkBytes);
        const imagess: PDFImage[] = await multipleImages(gatherPremises ?? [] as Document[], pdfDoc);
        if (imagess && imagess.length > 0) {
            drawMultipleImages(imagess);
        }
        const pdfBytes = await pdfDoc.save()
        const document = await savePdf(pdfBytes, 'inspectionReport', id, 'PROFORMA FOR INSPECTION OF OF PESTICIDE MANUFACTURING UNITL')
        if (isSeasonal && seasonalInspectionData) {
            if (seasonalInspectionData.inspectionData) {
                seasonalInspectionData.inspectionData.seasonalInpsectionDoc = document;
            }
            return await updateSeasonalInspectionWithInspectionDoc(seasonalInspectionData?.id, seasonalInspectionData, token as string);
        }
        if (applicationStatus) {
            await setPdfInInspectionReport(applicationStatus, document, token);
        }
        const base64string = Buffer.from(pdfBytes).toString('base64');
        return base64string;
    } catch (error) {
        console.error("Error generating NOC Form B:", error);
        throw new Error(error instanceof Error ? error.message : 'Error generating NOC Form B');
    }
}

