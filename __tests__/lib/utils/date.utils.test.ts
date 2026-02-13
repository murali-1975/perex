import { DateRangeCalculator } from '@/lib/utils/date.utils';

describe('DateRangeCalculator', () => {
    beforeAll(() => {
        jest.useFakeTimers();
        // Set a fixed date: Jan 15, 2024, 12:00:00 Local Time
        jest.setSystemTime(new Date(2024, 0, 15, 12, 0, 0));
    });

    afterAll(() => {
        jest.useRealTimers();
    });

    describe('getRange', () => {
        it('should return correct range for "week"', () => {
            const { start, end } = DateRangeCalculator.getRange('week');
            // 7 days ago
            const expectedStart = new Date(2024, 0, 15, 12, 0, 0);
            expectedStart.setDate(15 - 7); // Jan 8

            expect(start).toEqual(expectedStart);
            expect(end).toEqual(new Date(2024, 0, 15, 12, 0, 0));
        });

        it('should return correct range for "month"', () => {
            const { start } = DateRangeCalculator.getRange('month');
            // Start of month: Jan 1, 2024, 00:00:00 Local
            const expectedStart = new Date(2024, 0, 1);

            expect(start).toEqual(expectedStart);
        });

        it('should return correct range for "month30"', () => {
            const { start } = DateRangeCalculator.getRange('month30');
            // 30 days ago: Dec 16, 2023
            const expectedStart = new Date(2024, 0, 15, 12, 0, 0);
            expectedStart.setDate(15 - 30);

            expect(start).toEqual(expectedStart);
        });

        it('should return correct range for "quarter"', () => {
            const { start } = DateRangeCalculator.getRange('quarter');
            // 90 days ago
            const expectedStart = new Date(2024, 0, 15, 12, 0, 0);
            expectedStart.setDate(15 - 90);

            expect(start).toEqual(expectedStart);
        });
    });
});
