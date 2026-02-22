export const reportRegistry: Record<string, { title: string; showDivision?: boolean }> = {
  // Seeds
  "seeds:dealer-license-summary": { title: "Seeds – Dealer License Summary", showDivision: true },
  "seeds:seed-producer-licenses": { title: "Seeds – Seed Producer Licenses" },
  "seeds:seed-processing-units": { title: "Seeds – Seed Processing Units" },
  "seeds:seed-distribution-licenses": { title: "Seeds – Seed Distribution Licenses" },
  "seeds:stock-and-sales": { title: "Seeds – Stock and Sales Reports" },
  "seeds:inspection-reports": { title: "Seeds – Inspection Reports" },
  "seeds:expired-valid-licenses": { title: "Seeds – Expired and Valid Licenses" },
  "seeds:valid-grace-expired-licenses": { title: "Seeds – Valid/Grace/Expired Licenses" },

  // Pesticides (examples from earlier set)
  "pesticides:manufacturing-licenses-summary": { title: "Pesticides – Manufacturing Licenses Summary" },
  "pesticides:half-yearly-inspection-manufacturing": {
    title: "Pesticides – Half Yearly Inspection (Manufacturing Units)",
  },

  // Fertilizers (examples)
  "fertilizers:total-licenses": { title: "Fertilizers – Total Number of Licenses", showDivision: true },
}
