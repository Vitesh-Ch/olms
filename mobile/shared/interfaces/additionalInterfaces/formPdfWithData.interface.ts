export interface FormPdfWithData {
    formName: string;
    pdf: Uint8Array;
    formData: JSON;
    base64?: string
}

export interface PesticidesFormPdfWithData {
    formName: string;
    pdfs: FormPdfWithData[];
    formData: JSON;

}
