import { Calendar, CalendarDate, LeapDay } from "./types";

export class CalendarHelper {
    calendar: Calendar;

    constructor(calendar: Calendar) {
        this.calendar = calendar;
    }

    getDaysInMonth(year: number, monthIndex: number): number {
        const month = this.calendar.static.months[monthIndex];
        if (!month) return 0;

        let days = month.length;

        // Handle leap days
        if (this.calendar.static.leapDays) {
            for (const leapDay of this.calendar.static.leapDays) {
                if (leapDay.timespan === monthIndex && !leapDay.intercalary) {
                    if (this.isLeapYear(year, leapDay)) {
                        days += 1;
                    }
                }
            }
        }

        return days;
    }

    isLeapYear(year: number, leapDay: LeapDay): boolean {
        // Sort intervals by interval length to handle exceptions correctly
        const intervals = [...leapDay.interval].sort((a, b) => a.interval - b.interval);

        let isLeap = false;

        for (const rule of intervals) {
            if (rule.ignore) continue;

            const offset = leapDay.offset || 0;
            const effectiveYear = year + offset;

            if (effectiveYear % rule.interval === 0) {
                if (rule.exclusive) {
                    isLeap = false;
                } else {
                    isLeap = true;
                }
            }
        }

        return isLeap;
    }

    // Helper to get total days in a year
    getDaysInYear(year: number): number {
        let days = 0;
        for (let i = 0; i < this.calendar.static.months.length; i++) {
            days += this.getDaysInMonth(year, i);
        }
        return days;
    }

    // Helper to get day of week index (0-based) for the first day of a month
    getFirstDayOfMonth(year: number, monthIndex: number): number {
        // Simplified calculation: calculate total days from a reference point (e.g., year 1, month 0)
        // This assumes year 1 starts on the first weekday defined in static.firstWeekDay (usually 0)

        // This is a naive implementation and might be slow for large years.
        // Ideally, we'd use a more mathematical approach based on cycles.
        // For "Baseline", we will try to compute it.

        // For optimization, one would pre-calculate epoch offsets.

        // Let's assume year 1 starts on calendar.static.firstWeekDay
        let totalDays = 0;

        // Add days for past years
        // Optimization: Use average year length or cycles if possible, but custom calendars make this hard.
        // Simple iteration for now (warning: slow for year 2026!)
        // To optimize, we can check if the calendar is purely periodic without complex leap rules.

        // Let's assume Gregorian-like for optimization if name matches "Gregorian"
        if (this.calendar.name.includes("Gregorian")) {
             // Use JS Date for Gregorian approximation if strict custom logic is too heavy
             // BUT user wants custom calendar support.
             // We will implement a slightly optimized loop or just basic loop.
             // Given 2000 years, a loop is fine in JS (~700k iterations).
        }

        // Optimization: Calculating day of week is complex for custom calendars.
        // For MVP, let's assume we want to render the current month correctly.
        // We need the weekday of day 1 of the current year.

        // Let's just implement a simple counter from year 1 for now.
        // Note: Real Calendarium uses a robust caching system.

        let daysSinceEpoch = 0;

        // Add days for full previous years
        for (let y = 1; y < year; y++) {
             daysSinceEpoch += this.getDaysInYear(y);
        }

        // Add days for previous months in current year
        for (let m = 0; m < monthIndex; m++) {
            daysSinceEpoch += this.getDaysInMonth(year, m);
        }

        const weekLength = this.calendar.static.weekdays.length;
        const startDay = this.calendar.static.firstWeekDay || 0;

        return (startDay + daysSinceEpoch) % weekLength;
    }

    dateToString(date: CalendarDate): string {
        if (date.year === null || date.month === null || date.day === null) return "Invalid Date";
        const monthName = this.calendar.static.months[date.month]?.name || "Unknown";
        return `${date.day} ${monthName}, ${date.year}`;
    }

    // Compare two dates. -1 if a < b, 1 if a > b, 0 if equal
    compareDates(a: CalendarDate, b: CalendarDate): number {
        if ((a.year || 0) !== (b.year || 0)) return (a.year || 0) - (b.year || 0);
        if ((a.month || 0) !== (b.month || 0)) return (a.month || 0) - (b.month || 0);
        return (a.day || 0) - (b.day || 0);
    }
}
