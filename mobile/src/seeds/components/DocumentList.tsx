import React from 'react';
import { View, Text, StyleSheet, FlatList, Linking, TouchableOpacity } from 'react-native';
import { Document } from '../../../shared/interfaces/document/document.interface';
import DistrictNewLicense from '../../../shared/interfaces/checkList/seeds/district/districtNewLicense';
import { NewMarketingOwnAPDocList } from '../../../shared/interfaces/checkList/pestcides/marketing/newMarketingOwnAPList';
import { theme } from '../../theme/core';
import { newManufactureCheckList } from '../../../shared/interfaces/checkList/pestcides/manufacture/newManufactureCheckList';

interface DocumentsListProps {
  type: 'withInAp' | 'district' | 'formulation';
  allDocs: Record<string, Document | Document[]>;
}

interface DocumentCategory {
  id: string;
  text: string;
  key: string;
}

const documentTypeMap: Record<DocumentsListProps['type'], DocumentCategory[]> = {
  withInAp: [...NewMarketingOwnAPDocList[0].newMarketingOwnAPLicense],
  district: [...DistrictNewLicense[0].newDistrictLicense],
  formulation: [...newManufactureCheckList[0].newManufactureLicense],
};

const getCategoryText = (categoryKey: string, type: DocumentsListProps['type']): string => {
  let cleanedKey = categoryKey.split('.').pop() || categoryKey;

  const match = categoryKey.match(/chemistQualification\[(\d+)\]\.qualificationDocs/);
  if (match) {
    const index = parseInt(match[1], 10) + 1;
    cleanedKey = `Chemist Qualification ${index}`;
  }
  const documentList = documentTypeMap[type];

  const matchedItem = documentList.find((item) => item.key === cleanedKey);
   const label = matchedItem ? matchedItem.text : cleanedKey;

   return prettifyLabel(label);
};

function prettifyLabel(raw: string): string {

  const noExt = raw.replace(/\.[^/.]+$/, '');
  const splitCamel = noExt.replace(/([a-z])([A-Z])/g, '$1 $2');
  const withSpaces = splitCamel.replace(/[_\-]+/g, ' ');
  return withSpaces
    .split(' ')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

const DocumentsList: React.FC<DocumentsListProps> = ({ type, allDocs }) => {
  const entries = Object.entries(allDocs);

  return (
    <View style={styles.container}>
      {entries.map(([category, documents], index) => {
        const documentList = Array.isArray(documents) ? documents : [documents];
        const isLastItem = index === entries.length - 1;

        return (
          <View
            key={category}
            style={[styles.categoryContainer, isLastItem && styles.lastCategory]}>
            <Text style={styles.categoryTitle}>{getCategoryText(category, type)}</Text>
            <FlatList
              scrollEnabled={false}
              data={documentList}
              keyExtractor={(doc) => doc.id ?? ''}
              renderItem={({ item }) => (
                <TouchableOpacity onPress={() => Linking.openURL(item.url)}>
                  <Text style={styles.documentText}>{item.name}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 25,
    backgroundColor: '#f5f5f5',
  },
  categoryContainer: {
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    paddingBottom: 8,
  },
  lastCategory: {
    borderBottomWidth: 0,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  documentText: {
    fontSize: 14,
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 4,
  },
});

export default DocumentsList;
