'use server';
import { getDistrictName, getMandalName, getVillageName, formattedDate } from '@/components/utils/helpers';
import { PDFDocument, rgb, StandardFonts, PDFPage } from 'pdf-lib';
import fs from 'fs/promises';
import { FormPdfWithData } from '@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface';
import { savePdf } from '@/components/utils/getPdf';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { findLicenseByID, updateLicensebyLicenseId } from '@/actions/license/license';
import { getHashXML } from '@/actions/utils/eSign/eSign';

export async function generateApprovedNocFormB(id?: string, token?: string, appLicenseId?: string, isPreview = false, formData?:any) {
    try {
        const staff = await preAuthorizeStaff(token || '');
        const staffName = staff?.name;
        const staffDesignation = staff?.username?.split('_')[0];
        let lincenses;
        let licenseData;
         if (isPreview) {
        licenseData = formData;
         } else{
             lincenses = await findLicenseByID(id || '');
             licenseData = typeof lincenses.licenseData === 'string' ? JSON.parse(lincenses.licenseData) : lincenses.licenseData;
         }
        const dateOfIssueDate = lincenses?.createdTimeStamp ? new Date(lincenses.createdTimeStamp) : new Date();
        const companyName = licenseData?.applicantDetails.companyName;
        const location = licenseData?.manufacturingAddress;
        const companyDetails = licenseData?.companyDetails;

        const pdfDoc = await PDFDocument.create();
        let page = pdfDoc.addPage([595, 842]);
        let { width, height } = page.getSize();
        const titleFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
        const textFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

        const formatAddress = (location: any) => {
            if (!location) return '';
            return [
                location.doorNo,
                location.location,
                location.vtc ? getVillageName(location.district, location.mmc, location.vtc) : '',
                location.mmc ? getMandalName(location.district, location.mmc) : '',
                location.district ? getDistrictName(location.district) : '',
                location.state ? location.state : 'Andhra Pradesh',
                `Pin Code: ${location.pinCode}`,
            ]
                .filter(Boolean)
                .join(', ');
        };

        const imageBytes = await fs.readFile('./public/assets/ap-logo-new.png');
        const image = await pdfDoc.embedPng(imageBytes);
        const borderImageBytes = await fs.readFile('./public/assets/pesticides-border.png');
        const borderImage = await pdfDoc.embedPng(borderImageBytes);
        const watermarkImageBytes = await fs.readFile('./public/assets/Doc-Watermark.png');
        const watermarkImage = await pdfDoc.embedPng(watermarkImageBytes);
        const dividerImageBytes = await fs.readFile('./public/assets/pesticides-divider.png');
        const dividerImage = await pdfDoc.embedPng(dividerImageBytes);
        const tickMark = await fs.readFile('./public/assets/Check-2.png');
        const tickMarkBytes = await pdfDoc.embedPng(tickMark);

        const borderMargin = 20;
        const marginBottom = 50;

        const drawImage = () => {
            if (yPosition <= marginBottom + 50) addNewPage();
            page.drawImage(image, {
                x: (width - 100) / 2,
                y: height - 200,
                width: 100,
                height: 105,
            });
            yPosition -= 20; // Increased space after image
        };
        const drawBorderImage = () => {
            page.drawImage(borderImage, {
                x: 10,
                y: 10,
                width: width - 20,
                height: height - 20,
            });
        };
        const drawWatermarkImage = () => {
            page.drawImage(watermarkImage, {
                x: 100,
                y: height - 600,
                width: 400,
                height: 400,
                opacity: 0.5,
            });
        };
        const drawDividerImage = () => {
            page.drawImage(dividerImage, {
                x: 150,
                y: yPosition,
                width: 300,
                height: 20,
            });
        };
        drawBorderImage();
        drawWatermarkImage();

        const centerX = width / 2;
        const topPadding = 20;
        page.drawText('GOVERNMENT OF ANDHRAPRADESH', {
            x: centerX - 150,
            y: height - topPadding - 40,
            size: 16,
            font: titleFont,
            color: rgb(0, 0, 0),
        });
        page.drawLine({
            start: { x: centerX - 150, y: height - topPadding - 43 },
            end: { x: centerX + 143, y: height - topPadding - 43 },
            thickness: 1,
            color: rgb(0, 0, 0),
        });

        page.drawText('DEPARTMENT OF AGRICULTURE', {
            x: centerX - 130,
            y: height - topPadding - 65,
            size: 16,
            font: titleFont,
            color: rgb(0, 0, 0),
        });
        page.drawLine({
            start: { x: centerX - 130, y: height - topPadding - 68 },
            end: { x: centerX + 129, y: height - topPadding - 68 },
            thickness: 1,
            color: rgb(0, 0, 0),
        });

        page.drawImage(image, {
            x: centerX - 25,
            y: height - topPadding - 140,
            width: 50,
            height: 50,
        });

        page.drawText('Form-B', {
            x: centerX - 28,
            y: height - topPadding - 165,
            size: 16,
            font: titleFont,
            color: rgb(0, 0, 0),
        });
        page.drawLine({
            start: { x: centerX - 30, y: height - topPadding - 168 },
            end: { x: centerX + 30, y: height - topPadding - 168 },
            thickness: 1,
            color: rgb(0, 0, 0),
        });
        page.drawText('NOC for Additional Factory Address', {
            x: centerX - 140,
            y: height - topPadding - 200,
            size: 16,
            font: titleFont,
            color: rgb(0, 0, 0),
        });

        const addNewPage = () => {
            page = pdfDoc.addPage([595, 842]);
            ({ width, height } = page.getSize());
            yPosition = height - 100;
            drawBorderImage();
            drawWatermarkImage();
        };

        const drawSignatureBlock = (
            page: PDFPage,
            containerX: number,
            containerY: number,
            staffName: string,
            staffDesignation: string,
            date: string
        ): number => {
            const tickMarkWidth = 45;
            const tickMarkHeight = 45;
            if (containerY <= marginBottom + 50) {
                addNewPage();
                containerY = yPosition;
            }
        
            // Tick mark left side
            page.drawImage(tickMarkBytes, {
                x: containerX - 65,
                y: containerY - tickMarkHeight - 25,
                width: tickMarkWidth,
                height: tickMarkHeight,
                opacity: 0.9,
            });
        
            let currentY = containerY;
            const textOffset = -15; // shift text left by 10px
        
            page.drawText("Licensing Authority", {
                x: containerX + textOffset,
                y: currentY,
                size: 12,
                font: boldFont,
            });
            currentY -= 20;
        
            page.drawText("State of Andhra Pradesh.", {
                x: containerX + textOffset,
                y: currentY,
                size: 12,
                font: boldFont,
            });
            currentY -= 20;
        
            page.drawText("Digitally Signed By", {
                x: containerX + textOffset,
                y: currentY,
                size: 12,
                font: boldFont,
            });
            currentY -= 20;
        
            page.drawText(`${staffName}, ${staffDesignation}`, {
                x: containerX + textOffset,
                y: currentY,
                size: 12,
                font: boldFont,
            });
            currentY -= 20;
        
            page.drawText(`${date}`, {
                x: containerX + textOffset,
                y: currentY,
                size: 12,
                font: boldFont,
            });
            currentY -= 20;
        
            page.drawText("Approved.", {
                x: containerX + textOffset,
                y: currentY,
                size: 12,
                font: boldFont,
            });
            currentY -= 20;
        
            return currentY;
        };
        

        const wrapText = (text: string, maxWidth: number, font: any, fontSize: number): string[] => {
            const cleanedText = text.replace(/\n/g, ' ').replace(/\r/g, '');
            const words = cleanedText.split(' ');
            const lines: string[] = [];
            let currentLine = '';

            words.forEach((word) => {
                const testLine = currentLine ? `${currentLine} ${word}` : word;
                const testWidth = font.widthOfTextAtSize(testLine, fontSize);

                if (testWidth <= maxWidth) {
                    currentLine = testLine;
                } else {
                    if (currentLine) lines.push(currentLine);
                    currentLine = word;
                }
            });

            if (currentLine) lines.push(currentLine);
            return lines;
        };

        let yPosition = height - 250;
        const lineHeight = 25;
        const pointSpacing = 10;
        const maxWidth = width - 2 * (borderMargin + 12);

        const points = [
            `1. This is to certify that the undersigned has "No Objection" for endorsement of the factory address of M/s. ${companyName} premises situated at ${formatAddress(location)} as an additional manufacturing unit in the following registration certificate issued by RC, of M/s ${companyName}.`,
            `2. The NOC is being issued on verification of the original certificate of registration.`,
            `3. This endorsement permission is subject to the condition that the Company shall not undertake any manufacturing activity of the above insecticide in the said premises until the address is endorsed in CIB certificates by the CIB Registration Authority and in Manufacturing License by the concerned Licensing Authority.`,
        ];

        points.forEach((point) => {
            const wrappedLines = wrapText(point, maxWidth, textFont, 12);

            wrappedLines.forEach((line) => {
                if (yPosition < borderMargin + 60) {
                    addNewPage();
                }
                page.drawText(line, {
                    x: borderMargin + 20,
                    y: yPosition,
                    size: 12,
                    font: textFont,
                    color: rgb(0, 0, 0),
                });
                yPosition -= lineHeight;
            });

            yPosition -= pointSpacing;
        });
        const tableHeader = ['SI.No', 'Name of Product', 'Category of Registration', 'Certificate of Registration No'];
        const columnWidths = [40, 150, 150, 190];

        const drawTableHeader = () => {
            let xPosition = borderMargin + 12;
            tableHeader.forEach((header, index) => {
                page.drawRectangle({
                    x: xPosition,
                    y: yPosition - 20,
                    width: columnWidths[index],
                    height: 20,
                    borderWidth: 1,
                    borderColor: rgb(0, 0, 0),
                });
                page.drawText(header, {
                    x: xPosition + 5,
                    y: yPosition - 15,
                    size: 12,
                    font: textFont,
                    color: rgb(0, 0, 0),
                });
                xPosition += columnWidths[index];
            });
            yPosition -= 20;
        };

        drawTableHeader();

        companyDetails.forEach(
            (detail: { productName: any; categoryofRegistration: any; registrationNo: any }, index: number) => {
                if (yPosition < borderMargin + 60) {
                    addNewPage();
                    drawTableHeader();
                }

                let xPosition = borderMargin + 12;
                const row = [(index + 1).toString(), detail.productName, detail.categoryofRegistration, detail.registrationNo];
                row.forEach((cell, cellIndex) => {
                    page.drawRectangle({
                        x: xPosition,
                        y: yPosition - 20,
                        width: columnWidths[cellIndex],
                        height: 20,
                        borderWidth: 1,
                        borderColor: rgb(0, 0, 0),
                    });
                    page.drawText(cell, {
                        x: xPosition + 5,
                        y: yPosition - 15,
                        size: 12,
                        font: textFont,
                        color: rgb(0, 0, 0),
                    });
                    xPosition += columnWidths[cellIndex];
                });
                yPosition -= 20;
            }
        );

        if (yPosition < borderMargin + 200) {
            addNewPage();
        }
        if (yPosition < borderMargin + 60) {
            addNewPage();
            yPosition = height - 100;
        }
        yPosition -= 20;
        // ✅ Use the reusable signature block instead of manual drawText
        yPosition = drawSignatureBlock(
            page,
            400,
            yPosition,
            staffName || '',
            staffDesignation || '',
            formattedDate(dateOfIssueDate)
        );

        // yPosition -= 50;
        if (yPosition <= marginBottom + 50) {
            addNewPage();
            yPosition = yPosition;
        }
        const toSectionText = ` 
        To
        The Secretary,
        Central Insecticides Board & Registration Committee,
        Directorate of Plant Protection, Quarantine & Storage,
        NH- IV, Faridabad, Haryana-121001

        Copy to M/s. ${companyName}`;

        const toSectionLines = toSectionText.split('\n');
        toSectionLines.forEach((line) => {
            if (yPosition < borderMargin + 20) {
                addNewPage();
                yPosition = height - 100;
            }
            page.drawText(line, {
                x: borderMargin - 10,
                y: yPosition,
                size: 12,
                font: textFont,
                color: rgb(0, 0, 0),
            });
            yPosition -= 15;
        });
        const pdfBytes = await pdfDoc.save();
          if(isPreview){
            console.log('isPreview',isPreview);
            console.log('pdfBytes',pdfBytes);
            return pdfBytes;
        }
        const savedPdf = await savePdf(pdfBytes, 'nonFumigationform-III', id || '', '', appLicenseId);
        licenseData.licenseDoc = savedPdf;
        if(lincenses){
        lincenses.licenseData = licenseData;
        await updateLicensebyLicenseId(lincenses);
        }
        // return formPdfWithData;
        const pdfBBuffer = Buffer.from(pdfBytes);
        const response = await getHashXML(pdfBBuffer, '1', appLicenseId as string);
        console.log('response', response);
        return response;
    } catch (error) {
        console.error('Error generating NOC Form B:', error);
        throw new Error(error instanceof Error ? error.message : 'Error generating NOC Form B');
    }
}
