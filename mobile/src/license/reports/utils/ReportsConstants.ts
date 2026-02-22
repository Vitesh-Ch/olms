import { IdType } from "../../../../shared/utilities/enum/idType";
const months = [
    { label: 'January', value: 'January' },
    { label: 'February', value: 'February' },
    { label: 'March', value: 'March' },
    { label: 'April', value: 'April' },
    { label: 'May', value: 'May' },
    { label: 'June', value: 'June' },
    { label: 'July', value: 'July' },
    { label: 'August', value: 'August' },
    { label: 'September', value: 'September' },
    { label: 'October', value: 'October' },
    { label: 'November', value: 'November' },
    { label: 'December', value: 'December' },
];
export default months;

export const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
];

export const seedClassTypeData = [
    { label: 'Breeder seed', value: IdType.BREEDER },
    { label: 'Foundation seed', value: IdType.FOUNDATION },
    { label: 'Certified seed', value: IdType.CERTIFIED },
];

const currentYear = new Date().getFullYear();
export const years = Array.from({ length: currentYear - 1900 + 1 }, (_, i) => {
    const year = currentYear - i;
    return { label: year.toString(), value: year.toString() };
});

export const seasonData = [
    { label: 'Kharif', value: 'Kharif' },
    { label: 'Rabi', value: 'Rabi' },
];
