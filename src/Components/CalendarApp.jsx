import { useState } from "react";

/*
 * CalendarApp (component)
 *
 * Purpose
 *   Small self-contained calendar + events UI. Users can navigate months,
 *   select a date, and add/edit/delete simple events.
 *
 * Key behaviors
 *   - Future-or-today selection only (handleDayClick guards against past dates).
 *   - Events are stored in local component state as an array of objects:
 *       { id: number, date: Date, time: "HH:MM", text: string }
 *   - The popup for creating/editing events is shown/hidden using showEventPopup state.
 *   - Editing an event re-populates the popup and updates the event in-place.
 *
 * State summary
 *   - currentMonth: 0-11
 *   - currentYear: full year number
 *   - selectedDate: Date object for the day being edited/created
 *   - showEventPopup: boolean
 *   - events: array of event objects (see shape above)
 *   - eventTime: { hours: '00'..'24', minutes: '00'..'60' } — stored as strings for easy input binding
 *   - eventText: string (limited to 60 chars in UI)
 *   - editingEvent: null | eventObject (when editing)
 *
 * Accessibility / integration notes
 *   - Icon elements (i.bx...) should be real <button> elements or get role="button" + aria-label in markup for keyboard/screen-reader users.
 *   - When opening the popup, move focus to the first input and set aria-modal="true"/trap focus. Restore focus on close.
 *   - Keep visual state (.current-day) and ARIA attributes (e.g., aria-current) in sync when updating selection.
 */

/* Component start and logical sections:
 * - constants: daysOfWeek, monthsInYear
 * - state: useState hooks
 * - derived values: daysInMonth, firstDayofMonth
 * - handlers: prevMonth, nextMonth, handleDayClick, handleEventSubmit, etc.
 * - render: JSX returned (calendar + events list + popup)
 */

const CalendarApp = () => {

    // Constants: weekday and month labels used in the UI
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const monthsInYear = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const currentDate = new Date();
    const [currentMonth, setCurrentMonth] = useState(currentDate.getMonth());
    const [currentYear, setCurrentYear] = useState(currentDate.getFullYear());
    const [selectedDate, setSelectedDate] = useState(currentDate);
    const [showEventPopup, setShowEventPopup] = useState(false);
    const [events, setEvents] = useState([]);
    const [eventTime, setEventTime] = useState({ hours: '00', minutes: '00' });
    const [eventText, setEventText] = useState('');
    const [editingEvent, setEditingEvent] = useState(null);

    // Derived values: number of days and which weekday the month starts on
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDayofMonth = new Date(currentYear, currentMonth, 1).getDay();

    // Handlers: navigation, day selection, event CRUD, and input updates
    // - prevMonth / nextMonth: update month and year correctly at boundaries
    // - handleDayClick: selects a date (only if today or future) and opens the popup
    // - handleEventSubmit: constructs an event object, handles create vs update, sorts events by date
    // - handleEditEvent: loads event into popup for editing
    // - handleDeleteEvent: removes event by id
    // - handleTimeChange: keeps hours/minutes as zero-padded strings
    const prevMonth = () => {
        setCurrentMonth((prevMonth) => (prevMonth === 0 ? 11 : prevMonth - 1));
        setCurrentYear((prevYear) => (currentMonth === 0 ? prevYear - 1 : prevYear));
    }

    const nextMonth = () => {
        setCurrentMonth((prevMonth) => (prevMonth === 11 ? 0 : prevMonth + 1));
        setCurrentYear((prevYear) => (currentMonth === 11 ? prevYear + 1 : prevYear));
    }

    const handleDayClick = (day) => {
        const clickedDate = new Date(currentYear, currentMonth, day);
        const today = new Date();

        if (clickedDate >= today || isSameDay(clickedDate, today)) {
            setSelectedDate(clickedDate);
            setShowEventPopup(true);
            setEventTime({ hours: '00', minutes: '00' });
            setEventText('');
            setEditingEvent(null);
        }
    }

    const isSameDay = (date1, date2) => {
        return date1.getDate() === date2.getDate() &&
        date1.getMonth() === date2.getMonth() &&
        date1.getFullYear() === date2.getFullYear();
    }
    
    const handleEventSubmit = () => {
        const newEvent = {
            id: editingEvent ? editingEvent.id : Date.now(),
            date: selectedDate,
            time: `${eventTime.hours.padStart(2, '0')}:${eventTime.minutes.padStart(2, '0')}`,
            text: eventText
        }

        let updatedEvents = [...events];
        
        if (editingEvent) {
            updatedEvents = updatedEvents.map((event) => 
                event.id === editingEvent.id ? newEvent : event
            );
        } else {
            updatedEvents.push(newEvent);
        }

        updatedEvents.sort((a, b) => new Date(a.date) - new Date(b.date));

        setEvents(updatedEvents);
        setEventTime({ hours: '00', minutes: '00' });
        setEventText('');
        setShowEventPopup(false);
        setEditingEvent(null);
    }

    const handleEditEvent = (event) => {
        setSelectedDate(new Date(event.date));
        setEventTime({
            hours: event.time.split(':')[0],
            minutes: event.time.split(':')[1]
        });
        setEventText(event.text);
        setEditingEvent(event);
        setShowEventPopup(true);
    }

    const handleDeleteEvent = (eventId) => {
        const updatedEvents = events.filter((event) => event.id !== eventId);
        setEvents(updatedEvents);
    }

    const handleTimeChange = (e) => {
        const { name, value } = e.target;
        setEventTime((prevTime) => ({
            ...prevTime,
            [name]: value.padStart(2, '0')
        }));
    }

    // Render: Calendar grid on the left and Events column on the right.
    // Notes for markup maintainers:
    //  - Replace <i> icons with <button aria-label="..."> where practical for better a11y.
    //  - Ensure date formatting (event.date.getMonth(), etc.) is correct when events are deserialized.
    return (
        <div className="calendar-app">
            <div className="calendar">
                <h1 className="heading">Calendar</h1>
                <div className="navigate-date">
                    <h2 className="month">{monthsInYear[currentMonth]},</h2>
                    <h2 className="year">{currentYear}</h2>
                    <div className="buttons">
                        <i className="bx bx-chevron-left" onClick={prevMonth}></i>
                        <i className="bx bx-chevron-right" onClick={nextMonth}></i>
                    </div>
                </div>
                <div className="weekdays">
                    {
                        daysOfWeek.map((day) => (
                            <span key={day}>{day}</span>
                        ))
                    }
                </div>
                <div className="days">
                    {[...Array(firstDayofMonth).keys()].map((_, index) => (
                        <span key={`empty-${index}`} />
                    ))}
                    {[...Array(daysInMonth).keys()].map((day) => (
                        <span key={day + 1} className={day + 1 === currentDate.getDate() 
                                                        && currentMonth === currentDate.getMonth()
                                                        && currentYear === currentDate.getFullYear() ? 'current-day' : ''}
                            onClick={() => handleDayClick(day + 1)}>
                            {day + 1}
                        </span>
                    ))}
                </div>
            </div>
            <div className="events">
                {showEventPopup && (
                    <div className="event-popup">
                        <div className="time-input">
                            <div className="event-popup-time">Time</div>
                            <input type="number" name="hours" 
                                min={0} 
                                max={24} 
                                className="hours" 
                                value={eventTime.hours} 
                                onChange={handleTimeChange} />
                            <input type="number" name="minutes" 
                                min={0} 
                                max={60} 
                                className="minutes"
                                value={eventTime.minutes}
                                onChange={handleTimeChange} />
                        </div>
                        <textarea placeholder="Enter Event Text (Maximum 60 Characters" 
                            value={eventText}
                            onChange={(e) => {
                                if (e.target.value.length <= 60) {
                                    setEventText(e.target.value)
                                }
                            }}></textarea>
                        <button className="event-popup-btn" onClick={handleEventSubmit}>
                            {editingEvent ? 'Update Event' : 'Add Event'}
                        </button>
                        <button className="close-event-popup" onClick={() => setShowEventPopup(false)}>
                            <i className="bx bx-x"></i>
                        </button>
                    </div>
                )}
                {events.map((event, index) => (
                    <div className="event" key={index}>
                        <div className="event-date-wrapper">
                            <div className="event-date">
                                {`${monthsInYear[event.date.getMonth()]} ${event.date.getDate()}, ${event.date.getFullYear()}`}
                            </div>
                            <div className="event-time">{event.time}</div>
                        </div>
                        <div className="event-text">{event.text}</div>
                        <div className="event-buttons">
                            <i className="bx bxs-edit-alt" onClick={() => handleEditEvent(event)}></i>
                            <i className="bx bxs-message-x" onClick={() => handleDeleteEvent(event.id)}></i>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default CalendarApp