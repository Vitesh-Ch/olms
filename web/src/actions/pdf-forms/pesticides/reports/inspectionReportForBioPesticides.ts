'use server';
import { PDFDocument, PDFFont, PDFPage, rgb, StandardFonts, PDFImage } from 'pdf-lib';
import fs, { stat } from 'fs/promises';
import { findApplicationStatusById } from '@/actions/applicationStatus/applicationStatus';
import {
    InsectidesAndSampleDrawnParticulars,
    InspectionDetails,
    InternalAnalysis,
    PesticidesBioPesticidesInspectionReport,
    StaffDetails,
} from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { getVillageName, getMandalName, getDistrictName, formattedDate } from '@/components/utils/helpers';
import { savePdf } from '@/components/utils/getPdf';
import { setPdfInInspectionReport } from '../../seed/reports/inspectionReport';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import sharp from 'sharp';
import imageSize from 'image-size';
import { getSafeFilePath } from '@/actions/documents/uploadedImage';
import { SeasonalInspection } from '@/sharedinterfaces/seasonal/seasonalInspection.interface';
import { updateSeasonalInspectionWithInspectionDoc } from '@/actions/seasonal/seasonalInspections';

const manPowerLabels: Record<string, string> = {
    qcControlBiologist: 'Quality Control Biologist',
    sufficientPersonnel: 'Sufficient personnel to supervise production, maintenance, stores etc.',
};

const generalRequirementLabels: Record<string, string> = {
    postCulture: 'Post culture production room with temperature and humidity control',
    mothOviPosition: 'Moth ovi-position room with temperature and humidity control',
    productionRoom: 'Production room with temperature and humidity control',
    diet: 'Diet preparation room',
    virusProcessingLab: 'Virus processing lab.',
    qcLab: 'Quality control lab.',
    formulationUnit: 'Formulation unit',
    coldStorage: 'Cold storage',
    washSterilizationFacility: 'Washing and sterilization facility',
    storeRoom: 'Stores room',
    protectiveClothing: 'Protective clothing',
    respiratoryDevices: 'Respiratory devices',
    firstAid: 'First aid measures.',
    wasteDisposal: 'Waste disposal arrangement in compliance with Pollution Control norms',
    extractionRoom: 'Extraction room',
};

const equipmentRequirementLabels: Record<string, string> = {
    dietPreparation: 'Diet preparation machine (mixer)',
    dietDispenser: 'Diet dispenser.',
    multiChannelPipette: 'Multi channel pipette',
    vacuumPump: 'Vacuum pump with an aspirator',
    blenders: 'Blenders',
    multipurposeCentrifuge: 'Multipurpose centrifuges',
    bodIncubator: 'B.O.D. incubator or an incubator room or an environmental chamber',
    scaleBalance: 'Scale balance',
    digitalBalance: 'Digital balance',
    haemocytometer: 'Haemocytometer shallow depth Counting chamber',
    hotAirOven: 'Hot air oven.',
    compoundResearchMicroscope: 'Compound research microscope',
    zoomMicroscope: 'Zoom microscope.',
    vortexMixers: 'Vortex mixers',
    tallyCounters: 'Tally counters',
    electricStove: 'Electric stove.',
    autoclave: 'Autoclave',
    shaker: 'Shaker.',
    waterDistillationUnit: 'Water distillation unit.',
    airConditioners: 'Air conditioners',
    humidifiers: 'Humidifiers',
    ovipositionIronCage: 'Oviposition iron cage',
    washingMachine: 'Washing machine',
    racksAndCabinet: 'Racks and cabinet',
    refrigerators: 'Refrigerators',
    phaseSeparationVessels: 'Phase separation vessels',
    decanter: 'Decanter',
    mixingVessels: 'Mixing vessels with stirrer',
    centrifuge: 'Centrifuge',
    soxhletApparatus: 'Soxhlet apparatus',
    thermometer: 'Electric oven with thermometer',
    chemicalCylinders: 'Chemical measuring cylinders',
    chemicalPumps: 'Chemical transfer pumps',
    pressurePump: 'Filter pressure pump',
    measuringCans: 'Measuring cans',
    weighingMachine: 'Electric weighing machine',
    counterScales: 'Counter scales',
    filtrationAssembly: 'Filtration assembly',
    distillationUnit: 'Water distillation unit',
    wristShaker: 'Wrist action shaker',
    blender: 'Blender',
    vortex: 'Vortex',
    largeContainers: 'Large air tight containers',
    fillingTrays: 'Material filling trays',
    storageTank: 'Storage tank',
    fillingMachine: 'Filling machine',
    sealingMachine: 'Sealing machine',
    packingAccessories: 'Packing accessories',
    hplcSystem: 'HPLC System',
    phMeter: 'pH meter',
    spectrophotometer: 'Spectrophotometer',
    refrigerator: 'Refrigerator',
    microscope: 'Microscope',
    uvLamp: 'U. V. Lamp',
    abelFlashPointApparatus: 'Abel flash point Apparatus',
    incubator: 'Incubator',
    glassware: 'Glassware viz. Conical Flasks, Test tubes, Beaker, Separating funnel, Funnels, Glass tubes, etc.',
    pipetteFillers: 'Pipette fillers',
    pipette: 'Pipette',
    burette: 'Burette',
    tlcApparatusAccessories: 'TLC apparatus & accessories',
    microSyringes: 'Micro-syringes',
    waterBath: 'Water bath',
    laminarFlow: 'Laminar Flow',
    balance: 'Balance (2-3 decimal places)',
    hotPlate: 'Hot plate',
    deepFreezer: 'Deep freezer',
    spirit: 'Spirit',
    petriDish: 'Petri dishes',
    titanium: 'Titanium inoculating needles',
    colonyCounter: 'Colony counter',
    plantFermentor: 'Plant Fermentor with all accessories / Bioreactor / Shaker',
    steamBioler: 'Steam Boiler',
    chillingPoint: 'Chilling plant',
    airCompressor: 'Air compressor',
    roSoftener: 'RO/ Softener (water treatment plant)',
    microCentrifuge: 'Micro centrifuge',
    magneticStirrer: 'Magnetic stirrer',
    sieves: '300 m and 160 m Sieves',
    electronicWeighingBalance: 'Electronic Weighing Balance',
    blenderHomogenizer: 'Blender/Homogenizer',
    vibroScreen: 'Vibro-screen',
    autoclavableBag: 'Autoclavable bag',
    largeAirtightContainer: 'Large air tight container',
    strappingMachine: 'Box strapping machine',
    racksCabinet: 'Racks and cabinet',
};

interface Document {
    id: string;
    key: string;
    url: string;
    name: string;
    label: string;
}
export async function inspectionFormatForBioPesticides(
    id: string,
    token: string,
    isSeasonal: boolean = false,
    seasonalInspectionData?: SeasonalInspection
) {
    try {
        const staff = await preAuthorizeStaff(token);
        const staffName = staff?.name;
        const staffDesignation = staff?.username?.split('_')[0] || '';
        const date = new Date();
        const formattedString = await formattedDate(date);
        const applicationStatus = isSeasonal ? null : await findApplicationStatusById(id, token);
        const verificationData: PesticidesBioPesticidesInspectionReport =
            isSeasonal && seasonalInspectionData
                ? seasonalInspectionData?.inspectionData
                : JSON.parse(JSON.stringify(applicationStatus?.verificationData));
        const getherPremises = verificationData?.saleInspectionDetails?.getherPremises as Document[] | undefined;
        const detailsOfInstalled = verificationData?.saleInspectionDetails?.detailsOfInstalled ?? [];
        const internalAnalysis = (verificationData.saleInspectionDetails?.internalAnalysis as InternalAnalysis[]) ?? [];
        const expertStaffConnected = (verificationData.saleInspectionDetails?.expertStaffConnected as StaffDetails[]) ?? [];
        const responsiblePersonNominated =
            (verificationData.saleInspectionDetails?.responsiblePersonNominated as StaffDetails[]) ?? [];
        const insecticidesAndSampleDrawnParticulars =
            (verificationData.saleInspectionDetails
                ?.inspectionsAndSampleDrawnParticulars as InsectidesAndSampleDrawnParticulars[]) ?? [];
        const detailsOfInspectingOfficer =
            (verificationData.saleInspectionDetails?.inspectingOfficer as InspectionDetails[]) ?? [];
        const detailsOfInspectingOfficerTableData = [
            ['S.No', 'Name of the inspector', 'Designation of the inspector', 'Recommendation of the inspecting officer'],
            ...detailsOfInspectingOfficer.map((item, index) => [
                (index + 1).toString(),
                item.inspectorName,
                item.inspectorDesignation,
                item.recommended ? 'Recommended for issues of License' : item.reason,
            ]),
        ];
        const samplesTableData = [
            [
                'S.No',
                'Year',
                'No.of inspections conducted by (DAO)',
                'No.of batches manufactured',
                'No.of samples drawn by the concerned Insecticide Inspector (MAO)',
                'No.of samples misbranded',
            ],
            ...insecticidesAndSampleDrawnParticulars?.map((item, index) => [
                (index + 1).toString(),
                item.year,
                item.numberOfInspectionsConductedByDAO,
                item.numberOfBatchesManufactured,
                item.numberOfBatchesManufacturedFormulation,
                item.numberOfSamplesDrawn,
                item.numberOfSamplesMisbranded,
            ]),
        ];
        const responsiblePersonTableData = [
            ['S.No', 'Name of responsible person', 'Father’s name', 'Qualification', 'Experience', 'Residential address'],
            ...responsiblePersonNominated?.map((item, index) => [
                (index + 1).toString(),
                item.name,
                item.fatherName,
                item.qualification,
                item.experience,
                item.residentialAddress,
            ]),
        ];
        const staffTableData = [
            ['S.No', 'Name of expert staff', 'Qualification', 'Experience', 'Residential address'],
            ...expertStaffConnected?.map((item, index) => [
                (index + 1).toString(),
                item.name,
                item.qualification,
                item.experience,
                item.residentialAddress,
            ]),
        ];
        const internalAnalysisTableData = [
            ['S.No', 'Name of Biopesticides', 'Year', 'Frequency of Analysis', 'Analysis Results'],
            ...internalAnalysis?.map((item, index) => [
                (index + 1).toString(),
                item.nameOfBioPesticides,
                item.year,
                item.frequencyOfAnalysis,
                item.analysisResults,
            ]),
        ];

        const installedTableData = [
            [
                'S.No',
                'Formulation Type',
                'Installed Capacity (KL/MTs)',
                'Existing Production (KL/MTs)',
                'Balance (KL/MTs)',
                'Proposed Quantity to be manufactured (KL/MTs)',
                'Remarks',
            ],
            ...detailsOfInstalled?.map((item: any, index: number) => [
                (index + 1).toString(),
                item?.formulationType ?? '',
                item?.installedCapacity ?? '',
                item?.existingProduction ?? '',
                item?.balance ?? '',
                item?.proposedQuantity ?? '',
                item?.remarks ?? '',
            ]),
        ];
        const saleInspectionDetails = verificationData?.saleInspectionDetails;
        const pdfDoc = await PDFDocument.create();
        let page = pdfDoc.addPage([842, 595]);
        let { width, height } = page.getSize();
        const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
        const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
        const imageBytes = await fs.readFile('./public/assets/ap-logo-new.png');
        const image = await pdfDoc.embedPng(imageBytes);
        const tickMark = await fs.readFile('./public/assets/Check-2.png');
        const tickMarkBytes = await pdfDoc.embedPng(tickMark);
        let yPosition = height - 50;
        const lineHeight = 22;
        const marginBottom = 50;
        const startX = 50;

        const addNewPage = (): PDFPage => {
            page = pdfDoc.addPage([842, 595]); // Add a new page
            ({ width, height } = page.getSize()); // Update page dimensions
            yPosition = height - 50; // Set yPosition closer to the top of the page (leave a 50px margin)
            return page;
        };
        const formatAddress = (input: Address | Address[] | undefined): string | string[] => {
            if (!input) return '';

            const format = (address: Address): string => {
                return [
                    address.doorNo ? `D.No:-${address.doorNo}` : '',
                    address.location,
                    address.vtc ? getVillageName(address.district ?? '', address.mmc ?? '', address.vtc) : '',
                    address.mmc ? getMandalName(address.district ?? '', address.mmc) : '',
                    address.district ? getDistrictName(address.district) : '',
                    address.state ? address.state : 'Andhra Pradesh',
                    `Pin Code: ${address.pinCode}`,
                ]
                    .filter(Boolean)
                    .join(', ');
            };

            if (Array.isArray(input)) {
                return input.map((addr) => format(addr));
            } else {
                return format(input);
            }
        };
        const drawText = (text: string, x: number, size = 14, font = regularFont, maxWidth: number = width - 140) => {
            if (yPosition <= marginBottom) {
                addNewPage();
            }
            if (maxWidth) {
                const words = text.split(' ');
                let line = '';
                for (const word of words) {
                    const testLine = line + word + ' ';
                    const testWidth = font.widthOfTextAtSize(testLine, size);
                    if (testWidth > maxWidth) {
                        page.drawText(line, { x, y: yPosition, size, font });
                        yPosition -= lineHeight;
                        line = word + ' ';
                    } else {
                        line = testLine;
                    }
                }
                if (line.trim().length > 0) {
                    page.drawText(line, { x, y: yPosition, size, font });
                    yPosition -= lineHeight;
                }
            } else {
                page.drawText(text, { x, y: yPosition, size, font });
                yPosition -= lineHeight;
            }
        };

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
        const multipleImages = async (
            getherPremises: { id: string; key: string; url: string; name: string; label: string }[],
            pdfDoc: PDFDocument
        ): Promise<PDFImage[]> => {
            const images: PDFImage[] = [];

            try {
                const photoItems = getherPremises.filter((item) => item.key === 'getherPremises');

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
                console.error('Error generating inspection images:', error);
            }

            return images;
        };

        const drawMultipleImages = (images: PDFImage[]) => {
            if (!images || images.length === 0) return;

            const title = 'Inspection Site Photos';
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

            page.drawText('Digitally Signed By Inspecting Officer', {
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
            if (yPosition <= marginBottom + 50) addNewPage();
            page.drawImage(image, {
                x: (width - 50) / 2,
                y: height - 60,
                width: 50,
                height: 50,
            });
            yPosition -= 20;
        };
        const wrapText = (text: string, maxWidth: number, font: PDFFont, fontSize: number): string[] => {
            const cleanedText = text?.replace(/\n/g, ' ').replace(/\r/g, '');
            const words = cleanedText?.split(' ');
            const lines: string[] = [];
            let line = '';

            words?.forEach((word) => {
                const testLine = line + word + ' ';
                const testWidth = font.widthOfTextAtSize(testLine, fontSize);
                if (testWidth > maxWidth) {
                    lines.push(line.trim());
                    line = word + ' ';
                } else {
                    line = testLine;
                }
            });

            if (line?.trim().length > 0) {
                lines.push(line.trim());
            }

            return lines;
        };

        const drawGroupedInspectionTable = (
            data: any[],
            x: number,
            y: number,
            page: PDFPage,
            width: number,
            height: number,
            regularFont: PDFFont,
            boldFont: PDFFont,
            addNewPage: () => PDFPage
        ): number => {
            const lineHeight = 16;
            const textSize = 14;
            const colWidthSet = {
                sNo: 30,
                key1: 30,
                key: 270,
                keyWithoutKey1: 300,
                value: 200,
            };

            let currentY = y;

            data.forEach((row) => {
                if (row.subRows && Array.isArray(row.subRows)) {
                    const subRowHeights = row.subRows.map((sub: { key1?: string; key: string }) => {
                        const keyW = sub.key1 ? colWidthSet.key : colWidthSet.keyWithoutKey1;
                        const lines = wrapText(sub.key, keyW - 10, regularFont, textSize);
                        return lines.length * lineHeight + 10;
                    });

                    const totalHeight = subRowHeights.reduce((a: number, b: number) => a + b, 0);

                    // Check if there's enough space on the current page
                    if (currentY - totalHeight < marginBottom) {
                        page = addNewPage();
                        currentY = height - 50;
                    }

                    page.drawRectangle({
                        x,
                        y: currentY - totalHeight,
                        width: colWidthSet.sNo,
                        height: totalHeight,
                        borderWidth: 1,
                        borderColor: rgb(0, 0, 0),
                    });
                    page.drawText(row.number, {
                        x: x + 5,
                        y: currentY - 15,
                        size: textSize,
                        font: regularFont,
                    });

                    let subY = currentY;
                    row.subRows.forEach((subRow: { key1?: string; key: string; value: string }, i: number) => {
                        const rowHeight = subRowHeights[i];
                        let xPos = x + colWidthSet.sNo;

                        const hasKey1 = !!subRow.key1;
                        if (hasKey1) {
                            page.drawRectangle({
                                x: xPos,
                                y: subY - rowHeight,
                                width: colWidthSet.key1,
                                height: rowHeight,
                                borderWidth: 1,
                                borderColor: rgb(0, 0, 0),
                            });
                            page.drawText(subRow.key1 ?? '', {
                                x: xPos + 5,
                                y: subY - 15,
                                size: textSize,
                                font: regularFont,
                            });
                            xPos += colWidthSet.key1;
                        }

                        const keyColWidth = hasKey1 ? colWidthSet.key : colWidthSet.keyWithoutKey1;
                        page.drawRectangle({
                            x: xPos,
                            y: subY - rowHeight,
                            width: keyColWidth,
                            height: rowHeight,
                            borderWidth: 1,
                            borderColor: rgb(0, 0, 0),
                        });

                        const lines = wrapText(subRow.key, keyColWidth - 10, regularFont, textSize);
                        let textY = subY - 15;
                        lines.forEach((line) => {
                            page.drawText(line, {
                                x: xPos + 5,
                                y: textY,
                                size: textSize,
                                font: regularFont,
                            });
                            textY -= lineHeight;
                        });

                        xPos += keyColWidth;

                        page.drawRectangle({
                            x: xPos,
                            y: subY - rowHeight,
                            width: colWidthSet.value,
                            height: rowHeight,
                            borderWidth: 1,
                            borderColor: rgb(0, 0, 0),
                        });

                        if (subRow.value) {
                            const valueLines = wrapText(subRow.value, colWidthSet.value - 10, regularFont, textSize);
                            let valueY = subY - 15;
                            valueLines.forEach((line) => {
                                page.drawText(line, {
                                    x: xPos + 5,
                                    y: valueY,
                                    size: textSize,
                                    font: regularFont,
                                });
                                valueY -= lineHeight;
                            });
                        }

                        subY -= rowHeight;
                    });

                    currentY -= totalHeight;
                } else {
                    const lines = wrapText(row.key, colWidthSet.keyWithoutKey1 - 10, regularFont, textSize);
                    const rowHeight = lines.length * lineHeight + 10;

                    // Check if there's enough space on the current page
                    if (currentY - rowHeight < marginBottom) {
                        page = addNewPage();
                        currentY = height - 50;
                    }

                    let xPos = x;

                    page.drawRectangle({
                        x: xPos,
                        y: currentY - rowHeight,
                        width: colWidthSet.sNo,
                        height: rowHeight,
                        borderWidth: 1,
                        borderColor: rgb(0, 0, 0),
                    });
                    page.drawText(row.number, {
                        x: xPos + 5,
                        y: currentY - 15,
                        size: textSize,
                        font: regularFont,
                    });

                    xPos += colWidthSet.sNo;

                    page.drawRectangle({
                        x: xPos,
                        y: currentY - rowHeight,
                        width: colWidthSet.keyWithoutKey1,
                        height: rowHeight,
                        borderWidth: 1,
                        borderColor: rgb(0, 0, 0),
                    });

                    let textY = currentY - 15;
                    lines.forEach((line) => {
                        page.drawText(line, {
                            x: xPos + 5,
                            y: textY,
                            size: textSize,
                            font: regularFont,
                        });
                        textY -= lineHeight;
                    });

                    xPos += colWidthSet.keyWithoutKey1;

                    page.drawRectangle({
                        x: xPos,
                        y: currentY - rowHeight,
                        width: colWidthSet.value,
                        height: rowHeight,
                        borderWidth: 1,
                        borderColor: rgb(0, 0, 0),
                    });

                    if (row.value) {
                        const valueLines = wrapText(row.value, colWidthSet.value - 10, regularFont, textSize);
                        let valueY = currentY - 15;
                        valueLines.forEach((line) => {
                            page.drawText(line, {
                                x: xPos + 5,
                                y: valueY,
                                size: textSize,
                                font: regularFont,
                            });
                            valueY -= lineHeight;
                        });
                    }

                    currentY -= rowHeight;
                }
            });

            return currentY;
        };

        const tgm = saleInspectionDetails?.sourceProcurementOfTGM;
        const hasUnitAdequate = saleInspectionDetails?.hasUnitAdequateFacilities;
        const basicDetails = hasUnitAdequate?.basicDetails;
        const inspectionData = [
            { number: '1', key: 'Name of the manufacturing unit', value: `${verificationData.nameOfManufacturingUnit}` },
            { number: '2', key: 'Location/Address of the unit', value: `${formatAddress(saleInspectionDetails?.siteAddress)}` },
            {
                number: '3',
                key: 'Purpose',
                value: `${verificationData.purposeOfInspection}`,
            },
            {
                number: '4',
                key: 'Is the Unit registered with DGT/Department of Industries & Commerce?',
                value: saleInspectionDetails?.registration?.departmentOfIndustries
                    ? `${saleInspectionDetails.registration.registrationNumber}, ${saleInspectionDetails.registration.yearOfRegistration}`
                    : 'NO',
            },
            {
                number: '5',
                key: 'Is the Unit certified by the Authority under Factories Act ?',
                value: saleInspectionDetails?.isUnitCertified ? 'Yes' : 'No',
            },
            { number: '6', key: 'Infrastructural Facilities:', value: `` },
            {
                number: '(a)',
                subRows: [
                    {
                        key1: '(i)',
                        key: 'Whether sufficient provisions have been made for storage of raw material and finished products of Botanical Bio pesticides, Microbial biopesticides, Bacculo viruses etc separately.',
                        value: saleInspectionDetails?.isWhetherSufficientProvision ? 'Yes' : 'No',
                    },
                    {
                        key1: '(ii)',
                        key: 'Has the Unit separate sheds and machinery required for the formulation of Botanical Bio pesticides, Microbial biopesticides, Bacculo viruses etc ?',
                        value: saleInspectionDetails?.hasUnitSeparate ? 'Yes' : 'No',
                    },
                    {
                        key1: '(iii)',
                        key: 'Is the machinery in working order ?',
                        value: saleInspectionDetails?.isMachineryWorking ? 'Yes' : 'No',
                    },
                ],
            },
            {
                number: '7',
                key: 'Whether Bathroom/Toilet facilities have been provided at the site',
                value: saleInspectionDetails?.isBathroomFacility ? 'Yes' : 'No',
            },
            {
                number: '8',
                subRows: [
                    {
                        key: 'Has the Unit made adequate arrangements for fire-fighting devices ?',
                        value: saleInspectionDetails?.hasUnitMade?.hasUnitMade ? 'Yes' : 'No',
                    },
                    {
                        key: 'If yes, details of systems provided.',
                        value: saleInspectionDetails?.hasUnitMade?.unitDescription ?? 'N/A',
                    },
                ],
            },
            {
                number: '9',
                key: 'Details of arrangements made for discharge of dust particles, fumes, effluents etc. If yes, details of systems provided.',
                value: saleInspectionDetails?.detailsOfArrangements?.detailsOfArrangements
                    ? saleInspectionDetails.detailsOfArrangements.arrangementDetails
                    : 'NO',
            },

            {
                number: '10',
                key: 'Are they doing any contract formulation ? If yes, for whom and for which items.',
                value: saleInspectionDetails?.isContractFormulation ? saleInspectionDetails?.contractFormulationText : 'NO',
            },
            {
                number: '11',
                key: 'Are the products manufactured by the Unit marketed by any other agency? If so, name & address thereof.',
                value: saleInspectionDetails?.isUnitMarketed
                    ? `${saleInspectionDetails?.nameOfAgency}, ${saleInspectionDetails?.addressOfAgency}`
                    : 'NO',
            },
            { number: '14', key: 'Source of procurement of TGM (Technical Grade Material)', value: '' },
            {
                number: '',
                subRows: [
                    { key: 'Quality assurance for TGM (Technical Grade Material):', value: '' },
                    { key1: 'i)', key: 'Testing facilities for TGM', value: `${tgm?.testingFacilityOfTGM}` },
                    { key1: 'ii)', key: 'No. of tests carried out for TGM', value: `${tgm?.noOfTestsCarriedOut}` },
                    { key1: 'iii)', key: 'Frequency of tests.', value: `${tgm?.frequencyTests}` },
                ],
            },
            {
                number: '13',
                subRows: [
                    {
                        key: 'Quantity of Bio - pesticides (product-wise) formulated (attach list) during the period',
                        value: `${saleInspectionDetails?.quantityOfBioPesticides?.periodFrom} to ${saleInspectionDetails?.quantityOfBioPesticides?.periodTo}`,
                    },
                ],
            },
            {
                number: '14',
                subRows: [
                    { key: 'Has the Unit adequate & proper facilities like:):', value: '' },
                    {
                        key1: 'a)',
                        key: 'Sufficient area for formulation & storage.',
                        value: hasUnitAdequate?.isSufficientArea ? 'Yes' : 'No',
                    },
                    {
                        key1: 'b)',
                        key: 'Separate sections for Botanical Bio pesticides, Microbial biopesticides, Bacculo viruses etc',
                        value: hasUnitAdequate?.isSeparatedSections ? 'Yes' : 'No',
                    },
                    {
                        key1: 'c)',
                        key: 'Vessels fitted with stirrers, filter, storage tanks for solvents for liquid formulation',
                        value: hasUnitAdequate?.isVesselsFitted ? 'Yes' : 'No',
                    },
                    {
                        key1: 'd)',
                        key: 'Filling & packing lines for powder, WP formulation, grinding mill Pulverizer, jet mill etc with blenders.',
                        value: hasUnitAdequate?.packingLines ? 'Yes' : 'No',
                    },
                    {
                        key1: 'e)',
                        key: 'Filling & sealing line for formulation and granules, granulated plant with accessories.',
                        value: hasUnitAdequate?.sealingLines ? 'Yes' : 'No',
                    },
                    {
                        key1: 'f)',
                        key: 'Sufficient technical manpower (Details).',
                        value: hasUnitAdequate?.sufficientTechnicalManPower ? 'Yes' : 'No',
                    },
                ],
            },
            {
                number: '15',
                key: 'How are the used containers/ packing and washing disposed off?',
                value: hasUnitAdequate?.howContainersDisposed ? 'YES' : 'NO',
            },
            {
                number: '16',
                key: 'Is drinking water facility sufficient for the workers at the factory premises ?',
                value: hasUnitAdequate?.isDrinkingWaterAvailable ? 'YES' : 'NO',
            },
            {
                number: '17',
                key: 'Are the workers being trained in safety measures and handling of savory equipments etc?',
                value: hasUnitAdequate?.areWorkersTrained ? 'YES' : 'NO',
            },
            {
                number: '18',
                key: 'Has the Unit provided protective clothing to the workers? Detail of protective clothing & respiratory devices being used.',
                value: hasUnitAdequate?.isUnitProvided ? hasUnitAdequate?.protectiveClothingDetails : 'NO',
            },
            {
                number: '19',
                key: 'Has the Unit made arrangements for adequate power supply (Electricity).',
                value: hasUnitAdequate?.isUnitArrangement ? 'YES' : 'NO',
            },
            {
                number: '20',
                subRows: [
                    {
                        key1: 'a)',
                        key: 'Are the medical facilities available in the factory premises?',
                        value: basicDetails?.areMedicalFacilities ? 'YES' : 'NO',
                    },
                    {
                        key1: 'b)',
                        key: 'Has the Unit ISI standard book on symptoms of poisoning and treatment?',
                        value: basicDetails?.hasUnitStandard ? 'YES' : 'NO',
                    },
                    {
                        key1: 'c)',
                        key: 'Are the workers being examined medically periodically? If yes, at what intervals',
                        value: basicDetails?.areWorkersExamined ? `${basicDetails.atWhatIntervals}` : 'NO',
                    },
                    {
                        key1: 'd)',
                        key: 'Is the Unit maintaining sickness record of its employees',
                        value: basicDetails?.isUnitMaintaining ? 'YES' : 'NO',
                    },
                    {
                        key1: 'e)',
                        key: 'Number of persons affected by the pesticides within three years.',
                        value: basicDetails?.numberOfPersonsAffected,
                    },
                    {
                        key1: 'f)',
                        key: 'Is the medical expert of the Unit familiar with pesticide poisoning?',
                        value: basicDetails?.isMedicalExpert ? 'YES' : 'NO',
                    },
                    {
                        key1: 'g)',
                        key: 'Name of Medical Officer with qualification.',
                        value: `${basicDetails?.detailsOfMedicalOfficer?.name}, ${basicDetails?.detailsOfMedicalOfficer?.qualification}`,
                    },
                    { key1: 'h)', key: 'How far his clinic is situated.', value: basicDetails?.howClinicSituated },
                    {
                        key1: 'i)',
                        key: 'What are the arrangements to take the patient to the doctor, if doctor is part-time?',
                        value: basicDetails?.arrangements,
                    },
                    {
                        key1: 'j)',
                        key: 'Are the antidotes readily available and facilities for first aid measures including artificial respiration?.',
                        value: basicDetails?.areAntidotesReadily ? 'YES' : 'NO',
                    },
                ],
            },
        ];

        const drawTable = (startY: number, tableData: any[][], regularFont: any, boldFont: any, columnWidths: number[]) => {
            let currentY = startY;

            // Separate headers and rows
            const [headers, ...rows] = tableData;

            // Calculate row heights dynamically based on wrapped text
            const calculateRowHeight = (row: any[]) =>
                Math.max(
                    ...row.map(
                        (cell, colIndex) => wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 14).length
                    )
                ) * lineHeight;

            const headerHeight = calculateRowHeight(headers);
            const rowHeights = rows.map((row) => calculateRowHeight(row));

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
                    const wrappedLines = wrapText(header?.toString(), columnWidths[colIndex] - 10, boldFont, 14);
                    let textY = y - 15;

                    wrappedLines.forEach((line) => {
                        page.drawText(line, {
                            x: xOffset + 5,
                            y: textY,
                            size: 14,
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
                    const wrappedLines = wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 14);
                    let textY = currentY - 15;

                    wrappedLines.forEach((line) => {
                        page.drawText(line, {
                            x: xOffset + 5,
                            y: textY,
                            size: 14,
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

        drawImage();
        drawText(
            'GOVERNMENT OF ANDHRA PRADESH',
            width / 2 - boldFont.widthOfTextAtSize('GOVERNMENT OF ANDHRA PRADESH', 14) / 2,
            14,
            boldFont
        );
        drawText(
            'DEPARTMENT OF AGRICULTURE',
            width / 2 - boldFont.widthOfTextAtSize('DEPARTMENT OF AGRICULTURE', 14) / 2,
            14,
            boldFont
        );
        drawText(
            'PROFORMA FOR INSPECTION OF BIO PESTICIDE MANUFACTURING UNIT',
            width / 2 - boldFont.widthOfTextAtSize('PROFORMA FOR INSPECTION OF BIO PESTICIDE MANUFACTURING UNIT', 14) / 2,
            14,
            boldFont
        );
        yPosition = drawGroupedInspectionTable(
            inspectionData,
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
        //Is the Laboratory equipped as per ISI requirements (List of equipments to be given)
        drawText('Is the Laboratory equipped as per ISI requirements (List of equipments to be given)', 72, 14, boldFont);
        const laboratoryEquipment = saleInspectionDetails?.laboratoryEquipment;
        if (laboratoryEquipment) {
            const laboratoryEquipmentTableData = [
                ['S.No.', 'Name of the equipment', 'Existing'],
                ...laboratoryEquipment.map((item, index) => [(index + 1).toString(), item.name, item.existing ? 'Yes' : 'No']),
            ];
            drawTable(yPosition, laboratoryEquipmentTableData, regularFont, boldFont, [50, 250, 200]);
            yPosition -= 20;
        }

        if (internalAnalysis) {
            drawText('Internal analysis of pesticides carried out:', 72, 14, boldFont);
            drawTable(yPosition, internalAnalysisTableData, regularFont, boldFont, [50, 200, 100, 150, 200]);
            yPosition -= 20;
        }
        drawText('Expert staff connected with the manufacturing:', 72, 14, boldFont);
        drawTable(yPosition, staffTableData, regularFont, boldFont, [50, 200, 100, 100, 250]);
        yPosition -= 20;
        drawText('Responsible Person nominated:', 72, 14, boldFont);
        drawTable(yPosition, responsiblePersonTableData, regularFont, boldFont, [50, 200, 100, 100, 100, 150]);
        yPosition -= 20;
        drawText('Inspections and sample drawn particulars', 72, 14, boldFont);
        drawTable(yPosition, samplesTableData, regularFont, boldFont, [50, 100, 85, 85, 85, 85, 85, 85, 85]);
        yPosition -= 20;
        drawText('Details of Inspecting officer', 72, 14, boldFont);
        drawTable(yPosition, detailsOfInspectingOfficerTableData, regularFont, boldFont, [50, 200, 150, 200]);
        yPosition -= 20;
        // drawText("Digitally Signed By Inspecting Officer", 450);
        // drawText(`${staffName.toUpperCase()}, ${staffDesignation}`, 450, 12, boldFont)
        // drawText(`Date : ${formattedDate(date)}`, 450);
        yPosition = drawSignatureBlock(page, 400, yPosition, staffName, staffDesignation, formattedString, tickMarkBytes);
        yPosition -= 20;

        //Details of Installed, Utilized and Available Production Capacities in the Manufacturing Unit section

        drawText('uring Unit', 72, 14, boldFont);
        drawTable(yPosition, installedTableData, regularFont, boldFont, [50, 150, 100, 100, 90, 90, 100, 100]);
        yPosition -= 20;
        // drawText("Digitally Signed By Inspecting Officer", 450);
        // drawText(`${staffName.toUpperCase()}, ${staffDesignation}`, 450, 12, boldFont)
        // drawText(`Date : ${formattedDate(date)}`, 450);
        yPosition = drawSignatureBlock(page, 400, yPosition, staffName, staffDesignation, formattedString, tickMarkBytes);
        drawText(
            'Minimum infrastructure facilities to be created by the manufacturers of Baculoviruses (NPV, GV):',
            72,
            14,
            boldFont
        );
        const baculovirusesMinimumInfra = saleInspectionDetails?.baculovirusesMinimumInfra;
        if (baculovirusesMinimumInfra) {
            const manpowerRequirement = baculovirusesMinimumInfra.manpowerRequirement;
            const generalRequirement = baculovirusesMinimumInfra.generalRequirement;
            const equipmentRequirement = baculovirusesMinimumInfra.equipmentRequirement;

            if (manpowerRequirement) {
                const manpowerRequirementTableData = [
                    ['Sl.No', 'Name of the Item', 'E/NE', 'Count', 'Remarks'],
                    ...Object.entries(manpowerRequirement).map(([key, value], index) => [
                        (index + 1).toString(),
                        manPowerLabels[key],
                        value.existing ? 'Existing' : 'Not Existing',
                        value.count ?? 'N/A',
                        value.remarks ?? 'N/A',
                    ]),
                ];
                drawText('MANPOWER REQUIREMENT', 72, 14, boldFont);
                drawTable(yPosition, manpowerRequirementTableData, regularFont, boldFont, [50, 200, 100, 100, 200]);
                yPosition -= 20;
            }
            if (generalRequirement) {
                const tableData = [
                    ['Sl.No', 'Name of the Item', 'E/NE', 'Count', 'Remarks'],
                    ...Object.entries(generalRequirement).map(([key, value], index) => [
                        (index + 1).toString(),
                        generalRequirementLabels[key],
                        value.existing ? 'Existing' : 'Not Existing',
                        value.count ?? 'N/A',
                        value.remarks ?? 'N/A',
                    ]),
                ];
                drawText('GENERAL REQUIREMENT', 72, 14, boldFont);
                drawTable(yPosition, tableData, regularFont, boldFont, [50, 200, 100, 100, 200]);
                yPosition -= 20;
            }
            if (equipmentRequirement) {
                const tableData = [
                    ['Sl.No', 'Name of the Item', 'E/NE', 'Count', 'Remarks'],
                    ...Object.entries(equipmentRequirement).map(([key, value], index) => [
                        (index + 1).toString(),
                        equipmentRequirementLabels[key],
                        value.existing ? 'Existing' : 'Not Existing',
                        value.count ?? 'N/A',
                        value.remarks ?? 'N/A',
                    ]),
                ];
                drawText('EQUIPMENT/INSTRUMENT REQUIREMENT', 72, 14, boldFont);
                drawTable(yPosition, tableData, regularFont, boldFont, [50, 200, 100, 100, 200]);
                yPosition -= 20;
            }
        }
        drawText(
            'Note: These are the general requirements of minimum infrastructure to be created by the manufacturers. However, for specific baculovirus formulation(s) and their quantum of production, requirement of manpower, space, equipment/ instrument may be needed.',
            72,
            14,
            boldFont
        );
        yPosition -= 20;
        // drawText("Digitally Signed By Inspecting Officer", 450);
        // drawText(`${staffName.toUpperCase()}, ${staffDesignation}`, 450, 12, boldFont)
        // drawText(`Date : ${formattedDate(date)}`, 450);
        yPosition = drawSignatureBlock(page, 400, yPosition, staffName, staffDesignation, formattedString, tickMarkBytes);
        yPosition -= 25;

        drawText(
            'Minimum infrastructure facilities to be created by the manufacturers of botanical biopesticides (Pyrethrum, Azadirachtin, Cymbopogon etc.)',
            72,
            14,
            boldFont
        );
        const botanicalBiopesticides = saleInspectionDetails?.botanicalBiopesticides;
        if (botanicalBiopesticides) {
            const manpowerRequirement = botanicalBiopesticides.manpowerRequirement;
            const generalRequirement = botanicalBiopesticides.generalRequirement;
            const botanicalPlantEqipment = botanicalBiopesticides.botanicalPlantEqipment;
            const laboratoryEquipment = botanicalBiopesticides.laboratoryEquipment;
            if (manpowerRequirement) {
                const manpowerRequirementTableData = [
                    ['Sl.No', 'Name of the Item', 'E/NE', 'Count', 'Remarks'],
                    ...Object.entries(manpowerRequirement).map(([key, value], index) => [
                        (index + 1).toString(),
                        manPowerLabels[key],
                        value.existing ? 'Existing' : 'Not Existing',
                        value.count ?? 'N/A',
                        value.remarks ?? 'N/A',
                    ]),
                ];
                drawText('MANPOWER REQUIREMENT', 72, 14, boldFont);
                drawTable(yPosition, manpowerRequirementTableData, regularFont, boldFont, [50, 200, 100, 100, 200]);
                yPosition -= 20;
            }
            if (generalRequirement) {
                const tableData = [
                    ['Sl.No', 'Name of the Item', 'E/NE', 'Count', 'Remarks'],
                    ...Object.entries(generalRequirement).map(([key, value], index) => [
                        (index + 1).toString(),
                        generalRequirementLabels[key],
                        value.existing ? 'Existing' : 'Not Existing',
                        value.count ?? 'N/A',
                        value.remarks ?? 'N/A',
                    ]),
                ];
                drawText('GENERAL REQUIREMENT', 72, 14, boldFont);
                drawTable(yPosition, tableData, regularFont, boldFont, [50, 200, 100, 100, 200]);
                yPosition -= 20;
            }
            if (botanicalPlantEqipment) {
                const tableData = [
                    ['Sl.No', 'Name of the Item', 'E/NE', 'Count', 'Remarks'],
                    ...Object.entries(botanicalPlantEqipment).map(([key, value], index) => [
                        (index + 1).toString(),
                        equipmentRequirementLabels[key],
                        value.existing ? 'Existing' : 'Not Existing',
                        value.count ?? 'N/A',
                        value.remarks ?? 'N/A',
                    ]),
                ];
                drawText('PLANT EQUIPMENT/INSTRUMENT REQUIREMENT', 72, 14, boldFont);
                drawTable(yPosition, tableData, regularFont, boldFont, [50, 200, 100, 100, 200]);
                yPosition -= 20;
            }
            if (laboratoryEquipment) {
                const tableData = [
                    ['Sl.No', 'Name of the Item', 'E/NE', 'Count', 'Remarks'],
                    ...Object.entries(laboratoryEquipment).map(([key, value], index) => [
                        (index + 1).toString(),
                        equipmentRequirementLabels[key],
                        value.existing ? 'Existing' : 'Not Existing',
                        value.count ?? 'N/A',
                        value.remarks ?? 'N/A',
                    ]),
                ];
                drawText('LABORATORY EQUIPMENT/INSTRUMENT REQUIREMENT', 72, 14, boldFont);
                drawTable(yPosition, tableData, regularFont, boldFont, [50, 200, 100, 100, 200]);
                yPosition -= 20;
            }
        }
        drawText(
            'Note: These are the general requirements of minimum infrastructure to be created by the manufacturers. However, for specific baculovirus formulation(s) and their quantum of production, requirement of manpower, space, equipment/ instrument may be needed.',
            72,
            14,
            boldFont
        );
        yPosition -= 20;
        // drawText("Digitally Signed By Inspecting Officer", 450);
        // drawText(`${staffName.toUpperCase()}, ${staffDesignation}`, 450, 12, boldFont)
        // drawText(`Date : ${formattedDate(date)}`, 450);
        yPosition = drawSignatureBlock(page, 400, yPosition, staffName, staffDesignation, formattedString, tickMarkBytes);
        yPosition -= 25;
        drawText(
            'Minimum infrastructure facilities to be created by the manufacturers of microbial biopesticides (Antagonistic fungi, Entomopathogenic fungi, Antagonistic bacteria, Entomotoxic bacteria).',
            72,
            14,
            boldFont
        );
        const microbialBiopesticides = saleInspectionDetails?.microbialBiopesticides;
        if (microbialBiopesticides) {
            const manPowerRequirement = microbialBiopesticides.manPowerRequirement;
            const generalRequirement = microbialBiopesticides.generalRequirement;
            const plantEquipmentRequirement = microbialBiopesticides.plantEquipmentRequirement;
            const labEquipmentRequirement = microbialBiopesticides.labEquipmentRequirement;
            if (manPowerRequirement) {
                const manpowerRequirementTableData = [
                    ['Sl.No', 'Name of the Item', 'E/NE', 'Count', 'Remarks'],
                    ...Object.entries(manPowerRequirement).map(([key, value], index) => [
                        (index + 1).toString(),
                        manPowerLabels[key],
                        value.existing ? 'Existing' : 'Not Existing',
                        value.count ?? 'N/A',
                        value.remarks ?? 'N/A',
                    ]),
                ];
                drawText('MANPOWER REQUIREMENT', 72, 14, boldFont);
                drawTable(yPosition, manpowerRequirementTableData, regularFont, boldFont, [50, 200, 100, 100, 200]);
                yPosition -= 20;
            }
            if (generalRequirement) {
                const generalRequirementTableData = [
                    ['Sl.No', 'Name of the Item', 'E/NE', 'Count', 'Remarks'],
                    ...Object.entries(generalRequirement).map(([key, value], index) => [
                        (index + 1).toString(),
                        generalRequirementLabels[key],
                        value.existing ? 'Existing' : 'Not Existing',
                        value.count ?? 'N/A',
                        value.remarks ?? 'N/A',
                    ]),
                ];
                drawText('GENERAL REQUIREMENT', 72, 14, boldFont);
                drawTable(yPosition, generalRequirementTableData, regularFont, boldFont, [50, 200, 100, 100, 200]);
                yPosition -= 20;
            }
            if (plantEquipmentRequirement) {
                const plantEquipmentRequirementTableData = [
                    ['Sl.No', 'Name of the Item', 'E/NE', 'Count', 'Remarks'],
                    ...Object.entries(plantEquipmentRequirement).map(([key, value], index) => [
                        (index + 1).toString(),
                        equipmentRequirementLabels[key],
                        value.existing ? 'Existing' : 'Not Existing',
                        value.count ?? 'N/A',
                        value.remarks ?? 'N/A',
                    ]),
                ];
                drawText('PLANT EQUIPMENT/INSTRUMENT REQUIREMENT', 72, 14, boldFont);
                drawTable(yPosition, plantEquipmentRequirementTableData, regularFont, boldFont, [50, 200, 100, 100, 200]);
                yPosition -= 20;
            }
            if (labEquipmentRequirement) {
                const tableData = [
                    ['Sl.No', 'Name of the Item', 'E/NE', 'Count', 'Remarks'],
                    ...Object.entries(plantEquipmentRequirement).map(([key, value], index) => [
                        (index + 1).toString(),
                        equipmentRequirementLabels[key],
                        value.existing ? 'Existing' : 'Not Existing',
                        value.count ?? 'N/A',
                        value.remarks ?? 'N/A',
                    ]),
                ];
                drawText('LABORATORY EQUIPMENT/ INSTRUMENT REQUIREMENT', 72, 14, boldFont);
                drawTable(yPosition, tableData, regularFont, boldFont, [50, 200, 100, 100, 200]);
                yPosition -= 20;
            }
        }
        drawText(
            'Note: These are the general requirements of minimum infrastructure to be created by the manufacturers. However, for specific baculovirus formulation(s) and their quantum of production, requirement of manpower, space, equipment/ instrument may be needed.',
            72,
            14,
            boldFont
        );
        yPosition -= 20;
        // drawText("Digitally Signed By Inspecting Officer", 450);
        // drawText(`${staffName.toUpperCase()}, ${staffDesignation}`, 450, 12, boldFont)
        // drawText(`Date : ${formattedDate(date)}`, 450);
        const imagess: PDFImage[] = await multipleImages(getherPremises ?? ([] as Document[]), pdfDoc);
        yPosition = drawSignatureBlock(page, 400, yPosition, staffName, staffDesignation, formattedString, tickMarkBytes);
        if (imagess && imagess.length > 0) {
            drawMultipleImages(imagess);
        }
        yPosition -= 25;

        const pdfBytes = await pdfDoc.save();
        const document = await savePdf(
            pdfBytes,
            'inspectionReport',
            id,
            'PROFORMA FOR INSPECTION OF BIO PESTICIDE MANUFACTURING UNIT'
        );
        if (isSeasonal && seasonalInspectionData) {
            if (seasonalInspectionData.inspectionData) {
                seasonalInspectionData.inspectionData.seasonalInpsectionDoc = document;
            }
            return await updateSeasonalInspectionWithInspectionDoc(
                seasonalInspectionData?.id,
                seasonalInspectionData,
                token as string
            );
        }
        if (applicationStatus) {
            await setPdfInInspectionReport(applicationStatus, document, token);
        }
        const base64string = Buffer.from(pdfBytes).toString('base64');
        return base64string;
    } catch (error) {
        console.error('Error generating NOC Form B:', error);
        throw new Error(error instanceof Error ? error.message : 'Error generating NOC Form B');
    }
}
