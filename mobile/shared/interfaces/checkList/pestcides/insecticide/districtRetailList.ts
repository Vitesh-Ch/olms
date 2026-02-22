const districtInsecticideList = [
    {
        title: 'List of submit documents',
        description: 'Make sure with all document before applying license',
        InsecticideLicenseCheckList:  [
            {
              id: '1',
              key: 'requestLetter',
              text: 'Request Letter'
            },
            {
              id: '2',
              key: 'rentalAgreementOfSalePoint',
              text: 'Ownership Document / Rental Agreement for Sale / Sale Deed of Sale Point '
            },
            {
              id: '3',
              key: 'rentalAgreementOfGodown',
              text: 'Ownership Document / Rental Agreement for Sale / Sale Deed of Godown'
            },
            {
              id: '4',
              key: 'gst',
              text: 'Copy of GST '
            },
            {
              id: '5',
              key: 'aadharAndPan',
              text: 'Applicant of Aadhar and PAN card pdfs'
            },
            {
              id: '6',
              key: 'photo',
              text: 'Photo of the Applicant'
            },
            {
              id: '7',
              key: 'responsibleQualification',
              text: 'Qualification Certificate of the Responsible Person'
            },
            {
              id: '8',
              key: 'responsiblePersonLegalAction',
              text: 'Responsible Person letter for Legal actions'
            },
            {
              id: '9',
              key: 'technicalPersonAadhar',
              text: 'Aadhar card of the technical person (Optional)'
            },
            {
              id: '10',
              key: 'appointmentLetter',
              text: 'Declaration for appointment of Technical person by Dealer Rs.100/- bond with notary. (Optional)'
            },
            {
              id: '11',
              key: 'technicalPersonWillingLetter',
              text: 'Willing letter of the technical person (Optional)'
            },
            {
              id: '12',
              key: 'photos',
              text: 'Photo of the Sale Point'
            },
            {
              id: '13',
              key: 'salePointPhoto',
              text: 'Photo of the Godown photo'
            },
            {
                id: '14',
                text: 'Declaration by the Applicant/Dealer about no food articles are stored in the premises of sale point/godown',
                key: 'noFoodDeclaration'
            },
            {
                id: '15',
                text: 'Proof of Age (SSC Memorandum / Birth Certificate / Aadhar Card / Any other relevant document)',
                key: 'proofOfAge'
            },
            {
                id: '16',
                text: 'Proof of Experience in Selling Insecticides (Declaration from the Applicant along with valid proof)',
                key: 'experienceProof'
            },
            {
                id: '17',
                text: 'Proof of Sales Turn Over (Declaration from the Applicant along with valid proof)',
                key: 'salesTurnOverProof'
            },
          ]
    }
] as const;

export default districtInsecticideList;