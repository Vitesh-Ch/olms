export const getSeedDifferenceInYears = (classOfSeed: string): number => {
    switch (classOfSeed) {
      case 'BREEDER_SEED':
        return 4;
      case 'FOUNDATION_SEED':
        return 3;
      default:
        return 1;
    }
  };
  
  export const calculatePermittedDate = (billDate: Date | undefined, classOfSeed: string): Date => {
    if (!billDate || !classOfSeed) throw new Error('Invalid input');
  
    const newDate = new Date(billDate);
    newDate.setFullYear(newDate.getFullYear() + getSeedDifferenceInYears(classOfSeed));
  
    return newDate; // Returns a Date object
  };
  
  