import * as React from "react";
import { Calendar, Event, Category } from "../types";
import { CalendarHelper } from "../calendar";

interface TimelineViewProps {
    calendar: Calendar;
    helper: CalendarHelper;
    onEditEvent: (event: Event) => void;
}

export const TimelineView: React.FC<TimelineViewProps> = ({ calendar, helper, onEditEvent }) => {
    // Sort events
    const sortedEvents = React.useMemo(() => {
        return [...calendar.events].sort((a, b) => {
            // Use sort timestamp if available, otherwise date comparison
            if (a.sort && b.sort) {
                return a.sort.timestamp - b.sort.timestamp;
            }
            return helper.compareDates(a.date, b.date);
        });
    }, [calendar.events, helper]);

    const getCategoryColor = (categoryId: string | null) => {
        if (!categoryId) return "var(--text-normal)";
        const category = calendar.categories.find(c => c.id === categoryId);
        return category ? category.color : "var(--text-normal)";
    };

    return (
        <div className="calendarium-timeline">
            <h3>Timeline</h3>
            {sortedEvents.length === 0 ? (
                <p>No events found.</p>
            ) : (
                <div className="timeline-container" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {sortedEvents.map(event => (
                        <div
                            key={event.id}
                            className="timeline-event"
                            style={{
                                borderLeft: `4px solid ${getCategoryColor(event.category)}`,
                                padding: '10px',
                                backgroundColor: 'var(--background-secondary)',
                                borderRadius: '4px',
                                cursor: 'pointer'
                            }}
                            onClick={() => onEditEvent(event)}
                        >
                            <div className="event-date" style={{ fontWeight: 'bold', color: 'var(--text-muted)' }}>
                                {helper.dateToString(event.date)}
                            </div>
                            <div className="event-name" style={{ fontSize: '1.1em' }}>
                                {event.name}
                            </div>
                            <div className="event-description" style={{ fontSize: '0.9em' }}>
                                {event.description}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
