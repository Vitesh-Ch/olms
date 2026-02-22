'use server';
import { getDistrictName, getMandalName, getVillageName } from '@/components/utils/helpers';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import fs from 'fs/promises';
import { findFertilizersFLicenseApplicationById } from '@/actions/fertilizers/application/manufacturing/manufacturingFLicenseApplication';
import { FormPdfWithData } from '@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface';
import { Type } from '@/sharedutilities/enum/type';
import { fetchGradeNames, getFCategoryIdByName } from '../snapshots/f-licenseSnapshot';
import { findAllOtherSubcategories, getGradesBySubCategoryId } from '@/actions/fertilizers/products/fertilizersProducts';

export async function generateFLicensePDF(id: string, token: string, type: Type) {
    try {
        const application = await findFertilizersFLicenseApplicationById(id, token);
        const applicantDetails =
            type === Type.NEW ? application.formData.applicantDetails : application.renewalData?.renewalFormData.applicantDetails;
        const applicantAddress =
            type === Type.NEW
                ? application.formData.applicantAddress
                : application.renewalData?.renewalFormData.isApplicantAddressChange
                    ? application.renewalData?.renewalFormData.praposedData?.applicantAddress
                    : application?.formData?.applicantAddress;
        const premisesAddress = type === Type.NEW ?
            application.formData.premisesAddress :
            application?.renewalData?.renewalFormData?.isPremisesAddressChange ?
                application.renewalData?.renewalFormData?.praposedData?.premisesAddress :
                application?.formData?.premisesAddress;
        const storageAddress =
            type === Type.NEW
                ? application.formData.storageAddress
                : application.renewalData?.renewalFormData.praposedData?.storageAddress;
        const doesApplicantProcess = application.formData.order1985;
        const isApplicantNewCorner = application.formData.isNewComer;
        const category =
            type === Type.NEW
                ? application.formData.productWithInAPStore
                : application.renewalData?.renewalFormData.praposedData?.productWithInAPStore;
        const productWithOtherThanAPStore =
            type === Type.NEW
                ? application.formData.productWithOtherThanAP
                : application.renewalData?.renewalFormData.praposedData?.productWithOtherThanAP;
        const formatString = (value: string | string[]): string => {
            if (!value) return '';

            const replaceUnderscores = (str: string) => str.replace(/_/g, ' ');

            if (Array.isArray(value)) {
                return value.map(replaceUnderscores).join(' ');
            }

            return replaceUnderscores(value);
        };
        const businessExperience =
            type === Type.NEW
                ? application.formData.businessExperience.experience
                : application.renewalData?.renewalFormData.praposedData?.businessExperience?.experience;
        const businessExperienceTableData = businessExperience
            ? businessExperience.map((item, index) => [
                (index + 1).toString(),
                formatString(item.fertiliserCategory),
                item.yearsOfExperience,
                item.monthOfExperience,
            ])
            : [];
        console.log('praposedData', application.renewalData?.renewalFormData?.praposedData?.fertilizersQuantity);
        const fertilizersQuantity = type === Type.NEW
            ? application.formData.fertilizersQuantity.quantity
            : application.renewalData?.renewalFormData.praposedData?.fertilizersQuantity?.quantity;
        console.log('fertilizersQuantity 12345gggg', fertilizersQuantity);
        const fertilizersQuantityTableData = fertilizersQuantity
            ? fertilizersQuantity.map((item, index) => [
                (index + 1).toString(),
                formatString(item.fertiliserCategory),
                item.quantity,
                item.units === 'tons' ? 'Metric Tons' : item.units,
            ])
            : [];
        console.log('fertilizersQuantityTableData', fertilizersQuantityTableData);

        const formatDate = async (date: string | number | Date): Promise<string> => {
            if (!date) return '';
            // Convert to Date object
            const validDate = new Date(date);

            // Check if the date is valid
            if (isNaN(validDate.getTime())) {
                throw new Error('Invalid date provided to formatDate');
            }

            // Extract day, month, and year
            const day = String(validDate.getDate()).padStart(2, '0'); // Ensures 2-digit day
            const month = String(validDate.getMonth() + 1).padStart(2, '0'); // Month is zero-based
            const year = validDate.getFullYear();

            return `${day}.${month}.${year}`; // Format as DD.MM.YYYY
        };
        const formatAddress = (applicantAddress: any) => {
            if (!applicantAddress) return '';
            return [
                applicantAddress.doorNo,
                applicantAddress.location,
                applicantAddress.vtc ? getVillageName(applicantAddress.district, applicantAddress.mmc, applicantAddress.vtc) : '',
                applicantAddress.mmc ? getMandalName(applicantAddress.district, applicantAddress.mmc) : '',
                applicantAddress.district ? getDistrictName(applicantAddress.district) : '',
                applicantAddress.state ? applicantAddress.state : 'Andhra Pradesh',
                applicantAddress.pinCode,
            ]
                .filter(Boolean)
                .join(', ');
        };

        const pdfDoc = await PDFDocument.create();
        let page = pdfDoc.addPage([595, 842]);
        let { width, height } = page.getSize();

        const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
        const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

        const imageBytes = await fs.readFile('./public/assets/ap-logo-new.png');
        const image = await pdfDoc.embedPng(imageBytes);

        let yPosition = height - 100
        const lineHeight = 18
        const marginBottom = 50

        const addNewPage = () => {
            page = pdfDoc.addPage([595, 842]);
            ({ width, height } = page.getSize());
            yPosition = height - 50;
        };
        const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth: number = width - 104) => {
            if (yPosition <= marginBottom) addNewPage();

            if (maxWidth) {
                const words = text.split(' ');
                let line = '';
                for (const word of words) {
                    const testLine = line + word + ' ';
                    const testWidth = font.widthOfTextAtSize(testLine, size);
                    if (testWidth > maxWidth) {
                        page.drawText(line, { x, y: yPosition, size, font });
                        yPosition -= lineHeight;
                        if (yPosition <= marginBottom) addNewPage();
                        line = word + ' ';
                    } else {
                        line = testLine;
                    }
                }
                if (line.trim().length > 0) {
                    if (yPosition <= marginBottom) addNewPage();
                    page.drawText(line, { x, y: yPosition, size, font });
                    yPosition -= lineHeight;
                }
            } else {
                page.drawText(text, { x, y: yPosition, size, font });
                yPosition -= lineHeight;
            }
        };

        const drawJustifiedText = (
            text: string,
            x: number,
            maxWidth: number,
            size = 12,
            font = regularFont
        ) => {
            const words = text.split(' ');
            let line = '';
            let lines: string[] = [];
            for (const word of words) {
                const testLine = line ? `${line} ${word}` : word;
                const testWidth = font.widthOfTextAtSize(testLine, size);
                if (testWidth > maxWidth && line) {
                    lines.push(line);
                    line = word;
                } else {
                    line = testLine;
                }
            }
            if (line) lines.push(line);

            const localLineHeight = Math.round(size * 1.2); // Reduced line height

            lines.forEach((lineText, idx) => {
                if (yPosition <= marginBottom + localLineHeight) addNewPage(); // Add new page if needed
                let drawX = x;
                // Only justify if not the last line and more than one word
                if (idx < lines.length - 1 && lineText.trim().includes(' ')) {
                    const wordsInLine = lineText.trim().split(' ');
                    const lineWidth = font.widthOfTextAtSize(lineText, size);
                    const spaceCount = wordsInLine.length - 1;
                    const extraSpace = (maxWidth - lineWidth) / spaceCount;
                    let currentX = x;
                    wordsInLine.forEach((word, i) => {
                        page.drawText(word, {
                            x: currentX,
                            y: yPosition,
                            size,
                            font,
                            color: rgb(0, 0, 0),
                        });
                        if (i < spaceCount) {
                            currentX += font.widthOfTextAtSize(word + ' ', size) + extraSpace;
                        }
                    });
                } else {
                    page.drawText(lineText, {
                        x: drawX,
                        y: yPosition,
                        size,
                        font,
                        color: rgb(0, 0, 0),
                    });
                }
                yPosition -= localLineHeight;
            });
        };

        const drawImage = () => {
            if (yPosition <= marginBottom + 50) addNewPage()
            page.drawImage(image, {
                x: (width - 100) / 2,
                y: height - 160,
                width: 100,
                height: 110,
            })
            yPosition -= 20
        }
        drawImage();
        page.drawText(`APPLICATION NUMBER: ${application.referenceNo}`, {
            x: 50,
            y: height - 40,
            size: 10,
            color: rgb(0, 0, 0),
        });
        const formattedDate = await formatDate(application.createdTimeStamp);
        page.drawText(`APPLICATION DATE: ${formattedDate}`, {
            x: width - 200,
            y: height - 40,
            size: 10,
            color: rgb(0, 0, 0),
        });
        yPosition -= 50
        drawText("DEPARTMENT OF AGRICULTURE", width / 2 - boldFont.widthOfTextAtSize("DEPARTMENT OF AGRICULTURE", 14) / 2, 14, boldFont)
        drawText("GOVERNMENT OF ANDHRA PRADESH", width / 2 - boldFont.widthOfTextAtSize("GOVERNMENT OF ANDHRA PRADESH", 14) / 2, 14, boldFont)
        drawText("Agriculture Market Committee,", width / 2 - boldFont.widthOfTextAtSize("Agriculture Market Committee,", 14) / 2, 14, boldFont)
        drawText("Chuttugunta, Guntur - 522007", width / 2 - boldFont.widthOfTextAtSize("Chuttugunta, Guntur - 522007", 14) / 2, 14, boldFont)
        page.drawLine({
            start: { x: 50, y: yPosition },
            end: { x: width - 50, y: yPosition },
            thickness: 2,
            color: rgb(0, 0, 0),
            dashArray: [5, 5],
        });
        yPosition -= 18
        drawText("FORM D", width / 2 - boldFont.widthOfTextAtSize("FORM D", 10) / 2, 12, boldFont)
        drawText("[See clause 14(2), 14(2) (b) and 18(1)]", width / 2 - regularFont.widthOfTextAtSize("[See clause 14(2) and 18(1)]", 10) / 2, 12)
        drawText("[ From of Apllication to obtain a certificate of manufacture of physical/granulated/", width / 2 - regularFont.widthOfTextAtSize("[ From of Apllication to obtain a certificate of manufacture of physical/granulated", 10) / 2, 12)
        drawText("Special Mixture of Fertilizer ]", width / 2 - regularFont.widthOfTextAtSize("Special Mixture of Fertilizer ]", 10) / 2, 12)
        yPosition -= 5
        drawJustifiedText("To", 52, width - 104);
        ["The Registering Authority, Guntur", 'Place: Guntur', 'State of Andhra Pradesh'].forEach((line) => drawJustifiedText(line, 52, width - 104))
        yPosition -= 5
        // drawPhotoImage();
        drawJustifiedText('1. Full Name and address of the Applicant:', 52, width - 104);
        drawJustifiedText(`Name  :   ${applicantDetails?.fullName}`, 70, width - 104);
        drawJustifiedText(`Address   :   ${formatAddress(applicantAddress)}`, 70, width - 104);

        yPosition -= 5;
        const doesApplicantProcessString = doesApplicantProcess ? 'Yes' : 'No';
        drawJustifiedText(
            `2. Does the applicant possess the qualification prescribed by the state Government under sub-clause(1) of Clause 14 of the Fertilizer Control Order, 1985 : ${doesApplicantProcessString}`,
            52,
            width - 104
        );

        yPosition -= 5;
        const isApplicantNewComerString = isApplicantNewCorner ? 'Yes' : 'No';
        drawJustifiedText(`3. Is the applicant a new comer? :    ${isApplicantNewComerString}`, 52, width - 104);

        yPosition -= 5;
        drawJustifiedText("4. Situation of the applicant's premises Where physical/ granulated/  special mixture of fertilisers/ organic fertiliser/ biofertiliser will be prepered.", 52, width - 104);
        drawJustifiedText(`1.Manufacturing Address`, 70, width - 104);
        drawJustifiedText(`Name : ${type === Type.RENEWAL && application.renewalData && application.renewalData.renewalFormData.praposedData?.manufacturingUnitName ? application.renewalData.renewalFormData.praposedData?.manufacturingUnitName : application.formData.firmName}`, 70, width - 104);
        drawJustifiedText(`Plot No   :  ${premisesAddress?.doorNo}`, 70, width - 104);
        drawJustifiedText(`Address :`, 70, width - 104, 12, boldFont);
        drawJustifiedText(`${formatAddress(premisesAddress)}`, 80, width - 104);
        drawJustifiedText(`2. Storage Address`, 70, width - 104);
        drawJustifiedText(`Address :`, 70, width - 104, 12, boldFont);
        if (Array.isArray(storageAddress)) {
            storageAddress.forEach((addr, idx) => {
                drawJustifiedText(`${idx + 1}. ${formatAddress(addr)}`, 80, width - 104);
            });
        } else {
            drawJustifiedText(`${formatAddress(storageAddress)}`, 70, width - 104);
        }
        yPosition -= 5;
        drawJustifiedText("5. Full particulars regarding specifications of the physical/granulated/special mixture of fertilisers/organic fertiliser/biofertiliser for which the certificate is required and the raw materials used in making the mixture.", 52, width - 104);
        // Draw "Within AP :" with underline
        const underlineText = `Within AP :`;
        drawJustifiedText(underlineText, 70, width - 104, 12, boldFont);
        const underlineWidth = boldFont.widthOfTextAtSize(underlineText, 12);
        page.drawLine({
            start: { x: 70, y: yPosition + 10 },
            end: { x: 70 + underlineWidth, y: yPosition + 10 },
            thickness: 1,
            color: rgb(0, 0, 0),
        });
        yPosition -= 5;


        if (category && Array.isArray(category) && category.length > 0) {
            for (const [idx, item] of category.entries()) {
                const categoryName = formatString(item.category || 'N/A');
                drawJustifiedText(`${idx + 1}. ${categoryName}`, 72, width - 104, 12, boldFont);
                if (item.gradeAndComposition) {
                    const gradeNames = await resolveGradeNames(item.category, item.gradeAndComposition);
                    for (const [gidx, grade] of gradeNames.entries()) {
                        const romanNum = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x',
                            'xi', 'xii', 'xiii', 'xiv', 'xv', 'xvi', 'xvii', 'xviii', 'xix', 'xx',
                            'xxi', 'xxii', 'xxiii', 'xxiv', 'xxv', 'xxvi', 'xxvii', 'xxviii', 'xxix', 'xxx',
                            'xxxi', 'xxxii', 'xxxiii', 'xxxiv', 'xxxv', 'xxxvi', 'xxxvii', 'xxxviii', 'xxxix', 'xl',
                            'xli', 'xlii', 'xliii', 'xliv', 'xlv', 'xlvi', 'xlvii', 'xlviii', 'xlix', 'l',
                            'li', 'lii', 'liii', 'liv', 'lv', 'lvi', 'lvii', 'lviii', 'lix', 'lx',
                            'lxi', 'lxii', 'lxiii', 'lxiv', 'lxv', 'lxvi', 'lxvii', 'lxviii', 'lxix', 'lxx',
                            'lxxi', 'lxxii', 'lxxiii', 'lxxiv', 'lxxv', 'lxxvi', 'lxxvii', 'lxxviii', 'lxxix', 'lxxx',
                            'lxxxi', 'lxxxii', 'lxxxiii', 'lxxxiv', 'lxxxv', 'lxxxvi', 'lxxxvii', 'lxxxviii', 'lxxxix', 'xc',
                            'xci', 'xcii', 'xciii', 'xciv', 'xcv', 'xcvi', 'xcvii', 'xcviii', 'xcix', 'c'
                        ][gidx] || (gidx + 1).toString();
                        drawJustifiedText(`   ${romanNum}. ${grade || 'N/A'}`, 90, width - 104);
                    }
                }
            }
        } else {
            drawJustifiedText('N/A', 72, width - 104, 12, boldFont);
        }
        yPosition -= 16;
        drawJustifiedText(`Other than AP :`, 70, width - 104, 12, boldFont);
        // Draw underline below the text
        const underlineOtherText = `Other than AP :`;
        const underlineOtherWidth = boldFont.widthOfTextAtSize(underlineOtherText, 12);
        page.drawLine({
            start: { x: 70, y: yPosition + 10 },
            end: { x: 70 + underlineOtherWidth, y: yPosition + 10 },
            thickness: 1,
            color: rgb(0, 0, 0),
        });
        yPosition -= 5;
        if (productWithOtherThanAPStore && Array.isArray(productWithOtherThanAPStore) && productWithOtherThanAPStore.length > 0) {
            // Fetch all subcategories for "Other State mixtures of micronutrients"
            const otherSubcategories = await findAllOtherSubcategories();
            for (const [idx, item] of productWithOtherThanAPStore.entries()) {
                const categoryName = formatString(item.category || 'N/A');
                drawJustifiedText(`${idx + 1}. ${categoryName}`, 72, width - 104, 12, boldFont);
                if (item.gradeAndComposition) {
                    // Find the subcategory ID for the current category
                    const selectedSubcategory = otherSubcategories.find((sub) => sub.name === item.category);
                    let gradeNames: string[] = Array.isArray(item.gradeAndComposition) ? item.gradeAndComposition : [item.gradeAndComposition];
                    if (selectedSubcategory) {
                        // Fetch grades for the selected subcategory
                        const grades = await getGradesBySubCategoryId(selectedSubcategory.id);
                        gradeNames = Array.isArray(item.gradeAndComposition)
                            ? item.gradeAndComposition.map((id) => {
                                const grade = grades.find((g) => g.key === id);
                                return grade ? grade.label : id;
                            })
                            : [item.gradeAndComposition].map((id) => {
                                const grade = grades.find((g) => g.key === id);
                                return grade ? grade.label : id;
                            });
                    }
                    for (const [gidx, grade] of gradeNames.entries()) {
                        const romanNum = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x',
                            'xi', 'xii', 'xiii', 'xiv', 'xv', 'xvi', 'xvii', 'xviii', 'xix', 'xx',
                            'xxi', 'xxii', 'xxiii', 'xxiv', 'xxv', 'xxvi', 'xxvii', 'xxviii', 'xxix', 'xxx',
                            'xxxi', 'xxxii', 'xxxiii', 'xxxiv', 'xxxv', 'xxxvi', 'xxxvii', 'xxxviii', 'xxxix', 'xl',
                            'xli', 'xlii', 'xliii', 'xliv', 'xlv', 'xlvi', 'xlvii', 'xlviii', 'xlix', 'l',
                            'li', 'lii', 'liii', 'liv', 'lv', 'lvi', 'lvii', 'lviii', 'lix', 'lx',
                            'lxi', 'lxii', 'lxiii', 'lxiv', 'lxv', 'lxvi', 'lxvii', 'lxviii', 'lxix', 'lxx',
                            'lxxi', 'lxxii', 'lxxiii', 'lxxiv', 'lxxv', 'lxxvi', 'lxxvii', 'lxxviii', 'lxxix', 'lxxx',
                            'lxxxi', 'lxxxii', 'lxxxiii', 'lxxxiv', 'lxxxv', 'lxxxvi', 'lxxxvii', 'lxxxviii', 'lxxxix', 'xc',
                            'xci', 'xcii', 'xciii', 'xciv', 'xcv', 'xcvi', 'xcvii', 'xcviii', 'xcix', 'c'][gidx] || (gidx + 1).toString();
                        drawJustifiedText(`   ${romanNum}. ${grade || 'N/A'}`, 90, width - 104);
                    }
                }
            }
        } else {
            drawJustifiedText('N/A', 72, width - 104, 12, boldFont);
        }
        yPosition -= 16;
        drawJustifiedText(`6. Full particulars of any other certificate of manufacture, if any, issued by any other Registering Authority.`, 52, width - 104);
        const registrationAuthority = type === Type.NEW ? application.formData.registrationAuthority : application.renewalData?.renewalFormData.praposedData?.registrationAuthority;
        const otherCertificateDetails = registrationAuthority?.isRegistrationAuthority === true ? 'YES' : 'NO';
        drawJustifiedText(`${otherCertificateDetails}`, 70, width - 104, 12, boldFont);
        yPosition -= 5;
        drawJustifiedText(`7. How long has the applicant been carrying on the business of preparing physical/granulated/special mixture of fertilisers/organic fertilisers/biofertilisers/mixture of micronutrient fertilisers?`, 52, width - 104);
        const isApplicable = type === Type.NEW ? application.formData.businessExperience.isApplicable : application.renewalData?.renewalFormData.praposedData?.businessExperience?.isApplicable;
        if (isApplicable) {
            if (businessExperienceTableData && businessExperienceTableData.length > 0) {
                businessExperienceTableData.forEach((row, index) => {
                    drawJustifiedText(`${index + 1}. Fertilizer Type: ${row[1] || 'N/A'}`, 90, width - 104);
                    drawJustifiedText(`Years: ${row[2] || 'N/A'}`, 100, width - 104);
                    drawJustifiedText(`Months: ${row[3] || 'N/A'}`, 100, width - 104);
                });
                yPosition -= 5;
            } else {
                drawJustifiedText('Not Applicable', 72, width - 104, 12, boldFont);
            }
        } else {
            drawJustifiedText('Not Applicable', 72, width - 104, 12, boldFont);
        }
        drawJustifiedText(`8. Quantities of each physical/granulated/special mixture of fertilisers/mixture of micronutrient fertilisers/organic fertilisers/bio fertilisers (in tonnes) in my/our possession on the date of the application and held at different addresses noted against each;`, 52, width - 104);
        const isMentioned = type === Type.NEW ? application.formData.fertilizersQuantity.isMentioned : application.renewalData?.renewalFormData.praposedData?.fertilizersQuantity?.isMentioned;
        if (isMentioned) {
            if (fertilizersQuantityTableData && fertilizersQuantityTableData.length > 0) {
                fertilizersQuantityTableData.forEach((row, index) => {
                    drawJustifiedText(`${index + 1}. Product: ${row[1] || 'N/A'}`, 90, width - 104);
                    drawJustifiedText(`Quantity: ${row[2] || 'N/A'}`, 100, width - 104);
                    drawJustifiedText(`Quantity Type: ${row[3] || 'N/A'}`, 100, width - 104);
                });
                yPosition -= 5;
            } else {
                drawJustifiedText('Not Applicable', 72, width - 104, 12, boldFont);
            }
        } else {
            drawJustifiedText('Not Applicable', 72, width - 104, 12, boldFont);
        }
        const organicFertilizersoptions = type === Type.NEW ? application.formData.fertilizerPreparationDetails : application.renewalData?.renewalFormData.praposedData?.fertilizerPreparationDetails;
        drawJustifiedText(`9 (i) If the applicant has been carrying on the business of preparing physical/granulated/special mixtures of fertilisers/mixture of micronutrient fertilisers/organic fertiliser/biofertiliser, give all particulars of such mixtures handled, the period and the place(s) at which the mixing of fertilisers was done; `, 52, width - 104);
        if (organicFertilizersoptions?.isApplicable) {
            const fertilizerPreparationDetails = organicFertilizersoptions.fertilizerPreparationDetails
            if (Array.isArray(fertilizerPreparationDetails) && fertilizerPreparationDetails.length > 0) {
                for (const [index, detail] of fertilizerPreparationDetails.entries()) {
                    const categoryName = formatString(detail.fertiliserCategory) || 'N/A';
                    const gradeNames = await resolveGradeNames(detail.fertiliserCategory, detail.gradeAndComposition);
                    drawJustifiedText(`${index + 1}. Fertilisers Category: ${categoryName}`, 90, width - 142);
                    drawJustifiedText(`Grade & Composition: ${gradeNames.join(', ') || 'N/A'}`, 100, width - 152);
                    drawJustifiedText(`Year: ${detail.year || 'N/A'}`, 100, width - 104);
                }
                yPosition -= 5;
            } else {
                drawJustifiedText('Not Applicable', 72, width - 104, 12, boldFont);
            }
        } else {
            drawJustifiedText('Not Applicable', 72, width - 104, 12, boldFont);
        }
        const bioFertilizersHandled =
            type === Type.NEW
                ? application.formData.fertilizerYearlyUsages
                : application.renewalData?.renewalFormData.praposedData?.fertilizerYearlyUsages;
        drawJustifiedText(
            `(ii) Also give the quantities of physical/granulated/special mixture of fertiliser/organic fertiliser/biofertiliser handled during the past calendar year; `,
            52,
            width - 104
        );
        if (bioFertilizersHandled?.isApplicable) {
            const fertilizerYearlyUsages = bioFertilizersHandled.fertilizerYearlyUsages;
            if (Array.isArray(fertilizerYearlyUsages) && fertilizerYearlyUsages.length > 0) {
                for (const [index, detail] of fertilizerYearlyUsages.entries()) {
                    const categoryName = formatString(detail.fertiliserCategory) || 'N/A';
                    const gradeNames = await resolveGradeNames(detail.fertiliserCategory, detail.gradeAndComposition);
                    drawJustifiedText(`${index + 1}. Fertilisers Category: ${categoryName}`, 90, width - 104);
                    drawJustifiedText(`Grade & Composition: ${gradeNames.join(', ') || 'N/A'}`, 100, width - 104);
                    drawJustifiedText(`Year: ${detail.year || 'N/A'}`, 100, width - 104);
                    drawJustifiedText(`Quantity: ${detail.quantity || 'N/A'}`, 100, width - 104);
                    drawJustifiedText(`Units: ${detail.units === 'tons' ? 'Metric Tons' : detail.units || 'N/A'}`, 100, width - 104);
                }// item.units==='tons'?'Metric Tons':item.units,
                yPosition -= 5;
            } else {
                drawJustifiedText('Not Applicable', 72, width - 104, 12, boldFont);
            }
        } else {
            drawJustifiedText('Not Applicable', 72, width - 104, 12, boldFont);
        }
        const isRenewal =
            type === Type.NEW
                ? application.formData.certificateRenewalReason
                : application.renewalData?.renewalFormData.praposedData?.certificateRenewalReason;
        drawJustifiedText(
            `10. If the application is for renewal, indicate briefly why the original certificate could not be acted on within the period of its validity:`,
            52,
            width - 104
        );
        if (isRenewal?.isApplicable) {
            drawJustifiedText(isRenewal.reason, 72, width - 104);
        } else {
            drawJustifiedText('Not Applicable', 72, width - 104, 12, boldFont);
        }
        yPosition -= 5;
        const specialMixtureOfFertilisers =
            type === Type.NEW
                ? application.formData.fertilizersMixture
                : application.renewalData?.renewalFormData.praposedData?.fertilizersMixture;
        drawJustifiedText(`11. In case of special mixture of fertilisers`, 52, width - 104);
        drawJustifiedText(`Name and address of the person requiring the special mixture of fertilisers:`, 52, width - 104);
        if (specialMixtureOfFertilisers?.isApplicable) {
            drawJustifiedText(`Name: ${specialMixtureOfFertilisers.name}`, 70, width - 104);
            drawJustifiedText(`Address :`, 70, width - 104, 12, boldFont);
            if (Array.isArray(specialMixtureOfFertilisers.addressOfPerson)) {
                specialMixtureOfFertilisers.addressOfPerson.forEach((addr: any, idx: number) => {
                    drawJustifiedText(`${formatAddress(addr)}`, 80, width - 104);
                });
            } else {
                drawJustifiedText(`${formatAddress(specialMixtureOfFertilisers.addressOfPerson)}`, 80, width - 104);
            }
        } else {
            drawJustifiedText('Not Applicable', 72, width - 104, 12, boldFont);
        }
        yPosition -= 10;
        drawJustifiedText('DECLARATION', width / 2 - boldFont.widthOfTextAtSize('DECLARATION', 14) / 2, width - 104, 14, boldFont);
        drawJustifiedText("(a). I have deposited the prescribed registration certificate fee / renewal fee.", 52, width - 104);
        yPosition -= 5;
        drawJustifiedText("(b). I / we declare that the information given above is true and correct to the best of my / our knowledge and belief, and no part there is false.", 52, width - 104);
        yPosition -= 5;
        drawJustifiedText("(c). I/we have carefully read the terms and conditions of the certificate of manufacture given in Form F appended to the Fertiliser (Control) Order, 1985 and agree to abide by them.", 52, width - 104);
        yPosition -= 5;
        drawJustifiedText("(d). I/we declare that the physical / granulated / special mixture of fertilisers / organic fertiliser / bio fertiliser for which certificate of manufacture is applied for shall be prepared by me / us or by a person having such qualifications as may be prescribed by the State Government from time to time or by any other person under my / our direction, supervision and control or under the direction, supervision and control or person having the said qualification.", 52, width - 104);
        yPosition -= 5;
        drawJustifiedText("(e). I/we declare that the requisite laboratory facility specified by the Controller, under this Order is possessed by me / us.", 52, width - 104);
        yPosition -= 5;
        drawJustifiedText("(f). In case of special mixture of fertilisers:", 52, width - 104);
        drawJustifiedText("I am enclosing an attested copy of the requisition made by the purchaser of the special mixture of fertilisers;", 60, width - 104);
        yPosition -= 10;
        drawJustifiedText("Name and address of applicant in Block Letters", 52, width - 104);
        drawJustifiedText(`Name : ${applicantDetails?.fullName?.toUpperCase()}`, 52, width - 104);
        drawJustifiedText(`Address : ${formatAddress(applicantAddress).toUpperCase()}`, 52, width - 104);
        yPosition -= 5;
        drawJustifiedText(`Date :    ${formattedDate}`, 52, 400);
        const village = applicantAddress && applicantAddress.vtc
            ? getVillageName(applicantAddress.district ?? '', applicantAddress.mmc ?? '', applicantAddress.vtc)
            : '';
        drawJustifiedText(`Place :  ${village}`, 52, 400);
        if (yPosition <= marginBottom + 70) {
            addNewPage();
            yPosition = height - 140;
        }
        drawJustifiedText("Signature of the Applicant(s)", 400, 300, 12, boldFont);
        const pdfBytes = await pdfDoc.save();
        const base64string = Buffer.from(pdfBytes).toString('base64');
        const formPdfWithData: FormPdfWithData = {
            formName: 'F-License',
            pdf: pdfBytes,
            base64: base64string,
            formData: JSON.parse(JSON.stringify(application.formData)),
        };
        return formPdfWithData;
    } catch (error) {
        console.error('Error generating Fertilisers Manufacturing F-License:', error);
        throw new Error(error instanceof Error ? error.message : 'Error generating Fertilisers Manufacturing F-License');
    }
}
export const resolveGradeNames = async (categoryName: string, gradeIds: string | string[]): Promise<string[]> => {
    const categoryId = await getFCategoryIdByName(categoryName);
    if (!categoryId) return Array.isArray(gradeIds) ? gradeIds : [gradeIds];
    const grades = await fetchGradeNames(categoryId);
    if (Array.isArray(gradeIds)) {
        return gradeIds.map(id => {
            const grade = grades.find(g => g.key === id);
            return grade ? grade.label : id;
        });
    } else {
        const grade = grades.find(g => g.key === gradeIds);
        return [grade ? grade.label : gradeIds];
    }
};