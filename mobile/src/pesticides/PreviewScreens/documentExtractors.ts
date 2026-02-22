import { Document } from '../../../shared/interfaces/document/document.interface';
import { PesticidesFormulationsFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface';

export const extractDocumentsFromFormulations = (formData: PesticidesFormulationsFormData) => {
  const extractedDocs: Record<string, Document | Document[]> = {};
  const traverse = (obj: any, parentKey = '') => {
    Object.keys(obj).forEach((key) => {
      const value = obj[key];
      const currentKey = parentKey ? `${parentKey}.${key}` : key;

      if (Array.isArray(value)) {
        if (value.length > 0 && value[0] instanceof Object && 'url' in value[0]) {
          extractedDocs[currentKey] = value;
        } else {
          value.forEach((item, index) => {
            if (typeof item === 'object' && item !== null) {
              traverse(item, `${currentKey}[${index}]`);
            }
          });
        }
      } else if (typeof value === 'object' && value !== null) {
        if ('url' in value) {
          extractedDocs[currentKey] = value;
        } else {
          traverse(value, currentKey);
        }
      }
    });
  };

  traverse(formData);
  return extractedDocs;
};
