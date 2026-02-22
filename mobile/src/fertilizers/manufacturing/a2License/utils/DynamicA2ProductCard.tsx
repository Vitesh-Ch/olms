import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OLMSMultiSelectField from '../../../../shared/components/OLMSMultiSelectField';
import { theme } from '../../../../theme/core';

interface Props {
    index: number;
    title: string;
    control: any;
    namePrefix: string;
    subOptions: { label: string; value: string }[];
    selectedSubOptions?: string[];
    onSubOptionsSelect: (vals: string[]) => void;
    onRemove: () => void;
    errors?: { chooseGrades?: { message: string } };
}

const DynamicA2ProductCard: React.FC<Props> = ({
    index,
    title,
    control,
    namePrefix,
    subOptions,
    onSubOptionsSelect,
    onRemove,
    errors,
}) => {
    const [isExpanded, setIsExpanded] = useState(true);

    return (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
				<Text style={styles.cardTitle} numberOfLines={2} ellipsizeMode="tail">{title}</Text>
                <View style={styles.icons}>
                    <TouchableOpacity onPress={() => setIsExpanded((e) => !e)}>
                        <MaterialCommunityIcons
                            name={isExpanded ? 'chevron-up' : 'chevron-down'}
                            size={20}
                            color={theme.colors.olms_dark_teal}
                        />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={onRemove} style={styles.trash}>
                        <MaterialCommunityIcons name="trash-can-outline" size={20} color={theme.colors.olms_error_red} />
                    </TouchableOpacity>
                </View>
            </View>

            {isExpanded && (
                <OLMSMultiSelectField
                    label="Choose grade & composition"
                    data={subOptions}
                    name={`${namePrefix}[${index}].chooseGrades`}
                    control={control}
                    onSelect={(vals) => onSubOptionsSelect(vals)}
                    errorMessage={errors?.chooseGrades?.message ?? null}
                />
            )}
        </View>
    );
};

export default DynamicA2ProductCard;

const styles = StyleSheet.create({
    card: {
        backgroundColor: theme.colors.olms_white_smoke,
        borderRadius: 8,
        padding: 12,
        marginTop: 12,
        borderColor: theme.colors.olms_light_gray_2,
        borderWidth: 2
    },
	cardHeader: {
		flexDirection: 'row',
		alignItems: 'center',
	},
	cardTitle: {
        fontSize: theme.fontSizes.olms_medium,
        fontWeight: 'bold',
        color: theme.colors.olms_primary_black,
		marginBottom: 5,
		flex: 1
    },
	icons: { flexDirection: 'row', alignItems: 'center', marginLeft: 8 },
    trash: { marginLeft: 12 },
});
