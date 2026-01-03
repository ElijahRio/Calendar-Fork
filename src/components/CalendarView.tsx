import * as React from "react";
import { Calendar, CalendarDate, Event } from "../types";
import { CalendarHelper } from "../calendar";

interface CalendarViewProps {
    calendar: Calendar;
    helper: CalendarHelper;
    onDateClick: (date: CalendarDate) => void;
    onEventClick: (event: Event) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ calendar, helper, onDateClick, onEventClick }) => {
    // Determine view state (currently viewing month/year)
    // For now, default to calendar.current
    const [viewDate, setViewDate] = React.useState<CalendarDate>(calendar.current);

    const currentMonth = React.useMemo(() => {
        return calendar.static.months[viewDate.month || 0];
    }, [calendar.static.months, viewDate.month]);

    const daysInMonth = React.useMemo(() => {
        if (!viewDate.year || viewDate.month === null) return 0;
        return helper.getDaysInMonth(viewDate.year, viewDate.month);
    }, [helper, viewDate.year, viewDate.month]);

    const firstDayOffset = React.useMemo(() => {
        if (!viewDate.year || viewDate.month === null) return 0;
        return helper.getFirstDayOfMonth(viewDate.year, viewDate.month);
    }, [helper, viewDate.year, viewDate.month]);

    const handlePrevMonth = () => {
        if (viewDate.month === null || viewDate.year === null) return;
        let newMonth = viewDate.month - 1;
        let newYear = viewDate.year;
        if (newMonth < 0) {
            newMonth = calendar.static.months.length - 1;
            newYear -= 1;
        }
        setViewDate({ ...viewDate, month: newMonth, year: newYear });
    };

    const handleNextMonth = () => {
        if (viewDate.month === null || viewDate.year === null) return;
        let newMonth = viewDate.month + 1;
        let newYear = viewDate.year;
        if (newMonth >= calendar.static.months.length) {
            newMonth = 0;
            newYear += 1;
        }
        setViewDate({ ...viewDate, month: newMonth, year: newYear });
    };

    const days = [];
    // Empty cells for offset
    for (let i = 0; i < firstDayOffset; i++) {
        days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }

    // Day cells
    for (let i = 1; i <= daysInMonth; i++) {
        const date = { year: viewDate.year, month: viewDate.month, day: i };

        // Find events for this day
        const dayEvents = calendar.events.filter(e =>
            helper.compareDates(e.date, date) === 0
        );

        days.push(
            <div
                key={`day-${i}`}
                className="calendar-day"
                style={{
                    border: '1px solid var(--background-modifier-border)',
                    minHeight: '80px',
                    padding: '5px',
                    position: 'relative',
                    cursor: 'pointer',
                    backgroundColor: 'var(--background-primary)'
                }}
                onClick={() => onDateClick(date)}
            >
                <div className="day-number" style={{ textAlign: 'right', fontWeight: 'bold' }}>{i}</div>
                <div className="day-events">
                    {dayEvents.map(event => (
                        <div
                            key={event.id}
                            className="day-event-marker"
                            style={{
                                fontSize: '0.8em',
                                backgroundColor: calendar.categories.find(c => c.id === event.category)?.color || 'var(--text-accent)',
                                color: 'var(--text-on-accent)',
                                padding: '2px 4px',
                                borderRadius: '2px',
                                marginTop: '2px',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                            }}
                            onClick={(e) => {
                                e.stopPropagation();
                                onEventClick(event);
                            }}
                        >
                            {event.name}
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="calendarium-calendar">
            <div className="calendar-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <button onClick={handlePrevMonth}>&lt;</button>
                <h3>{currentMonth?.name} {viewDate.year}</h3>
                <button onClick={handleNextMonth}>&gt;</button>
            </div>
            <div className="calendar-grid" style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${calendar.static.weekdays.length}, 1fr)`,
                gap: '5px'
            }}>
                {calendar.static.weekdays.map(day => (
                    <div key={day.id} className="weekday-header" style={{ textAlign: 'center', fontWeight: 'bold', padding: '5px' }}>
                        {day.name}
                    </div>
                ))}
                {days}
            </div>
        </div>
    );
};
