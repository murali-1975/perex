import { COLOR_PALETTE } from '@/lib/constants/colors';

/**
 * Utility class for color generation and management
 */
export class ColorGenerator {
    private static readonly PALETTE = COLOR_PALETTE.CATEGORY_COLORS;

    /**
     * Get a consistent color for a category based on its ID
     * @param categoryId - The category ID
     * @returns Hex color string
     */
    static getColorForCategory(categoryId: string): string {
        const index = categoryId.charCodeAt(0) % this.PALETTE.length;
        return this.PALETTE[index];
    }

    /**
     * Get a random color from the palette
     * @returns Hex color string
     */
    static getRandomColor(): string {
        const index = Math.floor(Math.random() * this.PALETTE.length);
        return this.PALETTE[index];
    }

    /**
     * Get color by index
     * @param index - Index in the palette
     * @returns Hex color string
     */
    static getColorByIndex(index: number): string {
        return this.PALETTE[index % this.PALETTE.length];
    }

    /**
     * Get all available colors
     * @returns Array of hex color strings
     */
    static getAllColors(): readonly string[] {
        return this.PALETTE;
    }
}
