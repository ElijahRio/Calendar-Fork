import * as React from "react";
import { TimelineView } from "./TimelineView";
import { CalendarView } from "./CalendarView";
import { EventModal } from "./EventModal";
import { Calendar, Event, CalendarDate } from "../types";
import { CalendarHelper } from "../calendar";

interface MainViewProps {
    initialCalendar: Calendar;
    onSave: (calendar: Calendar) => void;
}

export const MainView: React.FC<MainViewProps> = ({ initialCalendar, onSave }) => {
    const [calendar, setCalendar] = React.useState<Calendar>(initialCalendar);
    const [viewMode, setViewMode] = React.useState<"calendar" | "timeline">("timeline");
    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [editingEvent, setEditingEvent] = React.useState<Event | undefined>(undefined);
    const [selectedDate, setSelectedDate] = React.useState<CalendarDate | undefined>(undefined);

    const helper = React.useMemo(() => new CalendarHelper(calendar), [calendar]);

    const handleCreateEvent = () => {
        setEditingEvent(undefined);
        setSelectedDate(calendar.current);
        setIsModalOpen(true);
    };

    const handleEditEvent = (event: Event) => {
        setEditingEvent(event);
        setIsModalOpen(true);
    };

    const handleDateClick = (date: CalendarDate) => {
        setEditingEvent(undefined);
        setSelectedDate(date);
        setIsModalOpen(true);
    };

    const handleSaveEvent = (event: Event) => {
        const newEvents = editingEvent
            ? calendar.events.map(e => e.id === event.id ? event : e)
            : [...calendar.events, event];

        const newCalendar = { ...calendar, events: newEvents };
        setCalendar(newCalendar);
        onSave(newCalendar);
    };

    return (
        <div className="calendarium-main-view" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div className="calendarium-controls" style={{ padding: '10px', borderBottom: '1px solid var(--background-modifier-border)', display: 'flex', justifyContent: 'space-between' }}>
                <div>
                    <button onClick={() => setViewMode("timeline")} className={viewMode === "timeline" ? "mod-cta" : ""}>Timeline</button>
                    <button onClick={() => setViewMode("calendar")} className={viewMode === "calendar" ? "mod-cta" : ""}>Calendar</button>
                </div>
                <button onClick={handleCreateEvent}>Add Event</button>
            </div>

            <div className="calendarium-content" style={{ flex: 1, overflow: 'auto', padding: '10px' }}>
                {viewMode === "timeline" ? (
                    <TimelineView
                        calendar={calendar}
                        helper={helper}
                        onEditEvent={handleEditEvent}
                    />
                ) : (
                    <CalendarView
                        calendar={calendar}
                        helper={helper}
                        onDateClick={handleDateClick}
                        onEventClick={handleEditEvent}
                    />
                )}
            </div>

            <EventModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveEvent}
                initialEvent={editingEvent}
                initialDate={selectedDate}
                helper={helper}
                categories={calendar.categories}
            />
        </div>
    );
};
