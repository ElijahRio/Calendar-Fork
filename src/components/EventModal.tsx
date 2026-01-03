import * as React from "react";
import { Event, CalendarDate, Category, Calendar } from "../types";
import { CalendarHelper } from "../calendar";

interface EventModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (event: Event) => void;
    initialEvent?: Event;
    initialDate?: CalendarDate;
    helper: CalendarHelper;
    categories: Category[];
}

export const EventModal: React.FC<EventModalProps> = ({
    isOpen, onClose, onSave, initialEvent, initialDate, helper, categories
}) => {
    const [name, setName] = React.useState("");
    const [description, setDescription] = React.useState("");
    const [year, setYear] = React.useState<number>(0);
    const [month, setMonth] = React.useState<number>(0);
    const [day, setDay] = React.useState<number>(1);
    const [category, setCategory] = React.useState<string>("");

    React.useEffect(() => {
        if (isOpen) {
            if (initialEvent) {
                setName(initialEvent.name);
                setDescription(initialEvent.description);
                setYear(initialEvent.date.year || 0);
                setMonth(initialEvent.date.month || 0);
                setDay(initialEvent.date.day || 1);
                setCategory(initialEvent.category || "");
            } else if (initialDate) {
                setName("");
                setDescription("");
                setYear(initialDate.year || 0);
                setMonth(initialDate.month || 0);
                setDay(initialDate.day || 1);
                setCategory("");
            }
        }
    }, [isOpen, initialEvent, initialDate]);

    if (!isOpen) return null;

    const handleSave = () => {
        const newEvent: Event = {
            id: initialEvent?.id || Date.now().toString(),
            name,
            description,
            date: { year, month, day },
            note: initialEvent?.note || null,
            category: category || null,
            type: initialEvent?.type || "Date",
            sort: {
                timestamp: Date.now(), // Simplified timestamp for sorting
                order: ""
            }
        };
        onSave(newEvent);
        onClose();
    };

    return (
        <div className="calendarium-modal-overlay" style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
            <div className="calendarium-modal" style={{
                backgroundColor: 'var(--background-primary)', padding: '20px', borderRadius: '8px', minWidth: '300px', display: 'flex', flexDirection: 'column', gap: '10px'
            }}>
                <h3>{initialEvent ? "Edit Event" : "New Event"}</h3>

                <input
                    type="text"
                    placeholder="Event Name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    style={{ padding: '5px' }}
                />

                <textarea
                    placeholder="Description"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    style={{ padding: '5px', minHeight: '60px' }}
                />

                <div className="date-inputs" style={{ display: 'flex', gap: '5px' }}>
                    <select value={month} onChange={e => setMonth(Number(e.target.value))} style={{ flex: 1 }}>
                        {helper.calendar.static.months.map((m, i) => (
                            <option key={i} value={i}>{m.name}</option>
                        ))}
                    </select>
                    <input
                        type="number"
                        value={day}
                        onChange={e => setDay(Number(e.target.value))}
                        style={{ width: '60px' }}
                    />
                    <input
                        type="number"
                        value={year}
                        onChange={e => setYear(Number(e.target.value))}
                        style={{ width: '80px' }}
                    />
                </div>

                <select value={category} onChange={e => setCategory(e.target.value)} style={{ width: '100%' }}>
                    <option value="">Select Category...</option>
                    {categories.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>

                <div className="modal-buttons" style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                    <button onClick={onClose}>Cancel</button>
                    <button onClick={handleSave} className="mod-cta">Save</button>
                </div>
            </div>
        </div>
    );
};
