// Maps each category to its required documents
export interface RequiredDocument {
  name: string;
  type: string;
}

export const categoryDocumentMap: Record<string, RequiredDocument[]> = {
  'GST': [
    { name: 'GST Certificate', type: 'PDF' },
    { name: 'PAN Card', type: 'PDF' },
    { name: 'GST Returns', type: 'PDF' },
  ],
  'GSTR-1': [
    { name: 'GSTR-1 Filing', type: 'PDF' },
    { name: 'Sales Register', type: 'XLSX' },
  ],
  'GSTR-2': [
    { name: 'GSTR-2 Filing', type: 'PDF' },
    { name: 'Purchase Register', type: 'XLSX' },
  ],
  'GSTR-3B': [
    { name: 'GSTR-3B Summary', type: 'PDF' },
    { name: 'Tax Payment Challan', type: 'PDF' },
  ],
  'GSTR-9': [
    { name: 'Annual Return GSTR-9', type: 'PDF' },
    { name: 'Reconciliation Statement', type: 'XLSX' },
  ],
  'Income Tax': [
    { name: 'PAN Card', type: 'PDF' },
    { name: 'Form 16', type: 'PDF' },
    { name: 'ITR Acknowledgement', type: 'PDF' },
  ],
  'ITR-1': [
    { name: 'ITR-1 Sahaj Filing', type: 'PDF' },
    { name: 'Salary Slips', type: 'PDF' },
  ],
  'ITR-2': [
    { name: 'ITR-2 Filing', type: 'PDF' },
    { name: 'Capital Gains Statement', type: 'PDF' },
  ],
  'TDS': [
    { name: 'TDS Certificate', type: 'PDF' },
    { name: 'Form 26AS', type: 'PDF' },
  ],
  'Form 26Q': [
    { name: 'Form 26Q Filing', type: 'PDF' },
    { name: 'TDS Challan', type: 'PDF' },
  ],
  'Form 24Q': [
    { name: 'Form 24Q Filing', type: 'PDF' },
    { name: 'Salary TDS Details', type: 'XLSX' },
  ],
  'Loan Processing': [
    { name: 'Bank Statement (6 months)', type: 'PDF' },
    { name: 'ID Proof', type: 'PDF' },
    { name: 'Address Proof', type: 'PDF' },
    { name: 'Income Proof', type: 'PDF' },
  ],
  'Company Registration': [
    { name: 'MOA (Memorandum of Association)', type: 'PDF' },
    { name: 'AOA (Articles of Association)', type: 'PDF' },
    { name: 'PAN Card', type: 'PDF' },
    { name: 'Director ID Proof', type: 'PDF' },
  ],
};

// Get all unique required documents for a set of categories
export function getRequiredDocuments(categories: string[]): RequiredDocument[] {
  const seen = new Set<string>();
  const docs: RequiredDocument[] = [];
  categories.forEach(cat => {
    const catDocs = categoryDocumentMap[cat] || [];
    catDocs.forEach(doc => {
      if (!seen.has(doc.name)) {
        seen.add(doc.name);
        docs.push(doc);
      }
    });
  });
  return docs;
}
