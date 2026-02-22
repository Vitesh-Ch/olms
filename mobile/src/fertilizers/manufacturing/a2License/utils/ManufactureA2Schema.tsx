import { z } from "zod";
import { DocumentSchemaMobile } from "../../../../../shared/validation/schemas";

export const A2RequiredDocs = z.object({
    requestLetter: z
        .array(DocumentSchemaMobile)
        .nonempty('Request Letter by the Applicant is required'),

    memorandumFormD: z
        .array(DocumentSchemaMobile)
        .nonempty('Memorandum of intimation in Form D duly signed by the Applicant is required'),

    copyofFormA2: z
        .array(DocumentSchemaMobile)
        .nonempty('Copy of existing Form A2 is required'),

    challan: z
        .array(DocumentSchemaMobile)
        .nonempty('Challan for Rs. 9,000/‑ is required'),

    responsiblePerson: z
        .array(DocumentSchemaMobile)
        .nonempty('Person responsible for legal compliance document is required'),

    proofOfLeaseDeed: z
        .array(DocumentSchemaMobile)
        .nonempty('Proof of lease deed is required'),

    copyOfSSICertificate: z
        .array(DocumentSchemaMobile)
        .nonempty('Copy of SSI Certificate is required'),

    listofLabEquipment: z
        .array(DocumentSchemaMobile)
        .nonempty('List of Lab Equipment is required'),

    listOfProductsToBeManufactured: z
        .array(DocumentSchemaMobile)
        .nonempty('List of products to be manufactured is required'),

    listOfSourceOfRawMaterial: z
        .array(DocumentSchemaMobile)
        .nonempty('List of sources of raw materials is required'),

    chemistAppointment: z
        .array(DocumentSchemaMobile)
        .nonempty('Chemist Appointment documents are required'),

    detailsofSamplesParticulars: z
        .array(DocumentSchemaMobile)
        .nonempty('Details of samples particulars for the last 3 years are required'),

    nonConvictionCertificate: z
        .array(DocumentSchemaMobile)
        .nonempty('Non Conviction Certificate is required'),

    ProductWiseSale5Years: z
        .array(DocumentSchemaMobile)
        .nonempty('Product‑wise sale particulars for the last 3 years are required'),

    additionalDocuments: z
        .array(DocumentSchemaMobile)
        .nonempty('GST and Aadhar of the Applicant are required'),

    intimationLetterToAllDAO: z
        .array(DocumentSchemaMobile)
        .nonempty('Intimation letter to all DAO is required'),
    intimationLetterToSecretary: z
        .array(DocumentSchemaMobile)
        .nonempty('Intimation letter to the Secretary is required'),
    intimationLetterToDirector: z
        .array(DocumentSchemaMobile)
        .nonempty('Intimation letter to the Director is required'),
    intimationLetterToSecretaryIntegratedNutrient: z
        .array(DocumentSchemaMobile)
        .nonempty('Intimation letter to the Secretary Integrated Nutrient is required'),
    intimationLetterToDepartmentOfFertilizers: z
        .array(DocumentSchemaMobile)
        .nonempty('Intimation letter to the Department of Fertilizers is required'),
    intimationLetterToCentralfertilizerQualityControl: z
        .array(DocumentSchemaMobile)
        .nonempty('Intimation letter to the Centralfertilizer Quality Control is required'),
    advertisementInTwoLocal: z
        .array(DocumentSchemaMobile)
        .nonempty('Advertisement in two local newspapers is required'),
    chemistDetailsDoc: z
        .array(DocumentSchemaMobile)
        .nonempty('Chemist Details document is required'),
});

export const stepSevenSchema = z.object({
    a2RenewalRequiredDocs: A2RequiredDocs
});
