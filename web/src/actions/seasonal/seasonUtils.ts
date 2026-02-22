/**
 * Utility functions for seasonal inspection calculations
 */

export enum Season {
    KHARIF = 'Kharif',
    RABI = 'Rabi',
}

/**
 * Calculate season from a date
 * Kharif: June (6) → September (9)
 * Rabi: October (10) → February (2)
 * @param date - Date to calculate season from
 * @returns Season (Kharif or Rabi)
 */
export function getSeasonFromDate(date: Date): Season {
    const month = date.getMonth() + 1; // getMonth() returns 0-11, so add 1

    if (month >= 6 && month <= 9) {
        return Season.KHARIF;
    } else if (month >= 10 || month <= 2) {
        return Season.RABI;
    } else {
        // March, April, May - default to Rabi (previous season)
        return Season.RABI;
    }
}

/**
 * Get season and year from a date
 * @param date - Date to calculate season and year from
 * @returns Object with season and year
 */
export function getSeasonAndYear(date: Date): { season: Season; year: number } {
    const season = getSeasonFromDate(date);
    const year = date.getFullYear();

    // If season is Rabi and month is Jan or Feb, it belongs to the previous year's Rabi season
    // (e.g., Jan 2025 is part of Rabi 2024)
    if (season === Season.RABI) {
        const month = date.getMonth() + 1;
        if (month === 1 || month === 2) {
            return { season, year: year - 1 };
        }
    }

    return { season, year };
}

/**
 * Get season key in format: "{season}_{year}" (e.g., "kharif_2024", "rabi_2024")
 * @param date - Date to calculate season key from
 * @returns Season key string
 */
export function getSeasonKey(date: Date): string {
    const { season, year } = getSeasonAndYear(date);
    return `${season.toLowerCase()}_${year}`;
}

/**
 * Get current season based on current date
 * Returns null if current month is March, April, or May (off-season)
 * @returns Current season or null if off-season
 */
export function getCurrentSeason(): Season | null {
    const now = new Date();
    const month = now.getMonth() + 1;

    if (month >= 6 && month <= 9) {
        return Season.KHARIF;
    } else if (month >= 10 || month <= 2) {
        return Season.RABI;
    } else {
        // March, April, May - off-season
        return null;
    }
}

/**
 * Get current season and year
 * Returns null if off-season
 */
export function getCurrentSeasonAndYear(): { season: Season; year: number } | null {
    const currentSeason = getCurrentSeason();
    if (!currentSeason) {
        return null;
    }

    const now = new Date();
    const year = now.getFullYear();

    // If season is Rabi and month is Jan or Feb, it belongs to the previous year's Rabi season
    if (currentSeason === Season.RABI) {
        const month = now.getMonth() + 1;
        if (month === 1 || month === 2) {
            return { season: currentSeason, year: year - 1 };
        }
    }

    return { season: currentSeason, year };
}

