export interface CalendariumData {
    calendars: Calendar[];
    defaultCalendar: string;
    dateFormat: string;
    parseDates: boolean;
    debug: boolean;
}

export interface Calendar {
    id: string;
    name: string;
    description: string;
    static: CalendarStatic;
    current: CalendarDate;
    events: Event[];
    categories: Category[];
}

export interface CalendarStatic {
    weekdays: Weekday[];
    months: Month[];
    moons: Moon[];
    eras: Era[];
    leapDays: LeapDay[];
    offset: number;
    firstWeekDay: number;
    displayDayNumber: boolean;
    displayMoons: boolean;
    padDays: number;
    padMonths: number;
}

export interface Weekday {
    id: string;
    name: string;
    type: string;
}

export interface Month {
    id: string;
    name: string;
    length: number;
    interval: number;
    offset: number;
    type: string;
}

export interface Moon {
    id: string;
    name: string;
    cycle: number;
    offset: number;
    faceColor: string;
    shadowColor: string;
}

export interface Era {
    id: string;
    name: string;
    format: string;
    description?: string;
    start?: CalendarDate;
    end?: CalendarDate;
    endsYear: boolean;
    isEvent: boolean;
    isStartingEra: boolean;
    type: string;
    category: string | null;
}

export interface LeapDay {
    id: string;
    name: string;
    interval: LeapDayInterval[];
    timespan: number; // Month index
    offset: number;
    intercalary: boolean;
    type: string;
}

export interface LeapDayInterval {
    interval: number;
    exclusive: boolean;
    ignore: boolean;
}

export interface CalendarDate {
    year: number | null;
    month: number | null;
    day: number | null;
}

export interface Event {
    id: string;
    name: string;
    description: string;
    date: CalendarDate;
    end?: CalendarDate;
    note: string | null;
    category: string | null;
    type: string;
    sort?: {
        timestamp: number;
        order: string;
    };
}

export interface Category {
    id: string;
    name: string;
    color: string;
}
