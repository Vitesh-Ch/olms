import { InsecticideApplicantRequiredDocs } from "./insecticideApplicantRequiredDocs.interface"


export interface InsecticideApplicantQualification {
    name: string
    fatherName: string //changed the spelling from facther to father
    email: string
    designation: string
    qualification: string
    experience: string
    salesTurnOver: string
    requiredDocs: InsecticideApplicantRequiredDocs

}