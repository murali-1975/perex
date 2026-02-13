// Color palette constants

export const COLOR_PALETTE = {
    PRIMARY: '#ff3366',
    SECONDARY: '#3366ff',
    SUCCESS: '#33cc99',
    WARNING: '#ffaa33',
    DANGER: '#ff6666',
    INFO: '#66ccff',

    // Category colors for charts
    CATEGORY_COLORS: [
        '#ff3366', // Primary red
        '#3366ff', // Blue
        '#33cc99', // Teal
        '#ffaa33', // Orange
        '#cc66ff', // Purple
        '#ff6666', // Light red
        '#66ccff', // Light blue
        '#99cc33', // Green
        '#ff9966', // Peach
        '#9966cc', // Violet
    ],
} as const;

export type ColorPalette = typeof COLOR_PALETTE;
