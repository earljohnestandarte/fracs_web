import React, { useEffect, useState } from "react";
import EventForm from "../Forms/EventForm";
import EventModal from "../Modal/EventModal";
import Breadcrumb from "../Breadcrumbs/Breadcrumb";
import Snackbar from "../Snackbars/Snackbar";
import { fetchEventsByOrganization } from "../../api/eventsAPI";

const Calendar = ({ roleId }) => {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(new Date(today));
  const [view, setView] = useState("month");
  const [events, setEvents] = useState([]);

  const monthName = currentDate.toLocaleString("default", { month: "long" });
  const year = currentDate.getFullYear();
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const [selectedDate, setSelectedDate] = useState(null);  
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedRange, setSelectedRange] = useState(null); 
  const [showModal, setShowModal] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', type: 'success' });

  // Safe setters to avoid runtime ReferenceError if HMR produced a stale module
  const selectEvent = (ev) => {
    if (typeof setSelectedEvent === 'function') {
      setSelectedEvent(ev);
    } else {
      console.warn('selectEvent: setSelectedEvent is not a function');
    }
  };
  const clearSelectedEvent = () => {
    if (typeof setSelectedEvent === 'function') {
      setSelectedEvent(null);
    } else {
      console.warn('clearSelectedEvent: setSelectedEvent is not a function');
    }
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    const orgId = user?.organization_id;
    if (orgId) {
      fetchEventsByOrganization(orgId)
        .then((data) => setEvents(data))
        .catch((err) => console.error("Error fetching events:", err));
    }
  }, []);

  const prevMonth = () => {
    setCurrentDate(new Date(year, currentDate.getMonth() - 1, 1));
  };
  const nextMonth = () => {
    setCurrentDate(new Date(year, currentDate.getMonth() + 1, 1));
  };
  const resetToday = () => setCurrentDate(new Date(today));

  const startOfMonth = new Date(year, currentDate.getMonth(), 1);
  const endOfMonth = new Date(year, currentDate.getMonth() + 1, 0);
  const firstDayIndex = startOfMonth.getDay();
  const totalDays = endOfMonth.getDate();

  const daysArray = [];
  // prev month days
  for (let i = firstDayIndex; i > 0; i--) {
    daysArray.push({
      date: new Date(year, currentDate.getMonth(), 1 - i),
      currentMonth: false,
    });
  }
  // current month days
  for (let i = 1; i <= totalDays; i++) {
    daysArray.push({
      date: new Date(year, currentDate.getMonth(), i),
      currentMonth: true,
    });
  }
  // next month filler
  while (daysArray.length < 42) {
    daysArray.push({
      date: new Date(year, currentDate.getMonth() + 1, daysArray.length - totalDays - firstDayIndex + 1),
      currentMonth: false,
    });
  }

  const eventColor = (importance) => {
    switch (importance) {
      case "Major":
        return "bg-indigo-100 text-indigo-800";
      case "Minor":
        return "bg-blue-100 text-blue-800";
      case "Required":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const renderMonthView = () => (
    <div className="rounded-lg overflow-hidden border border-gray-200">
      {/* Weekdays */}
      <div className="grid grid-cols-7 bg-gray-50 text-xs sm:text-sm">
        {weekDays.map(day => (
          <div key={day} className="p-2 text-center font-medium text-gray-600">{day}</div>
        ))}
      </div>

      {/* Days */}
      <div className="grid grid-cols-7 border-t border-gray-200">
        {daysArray.map(({ date, currentMonth }, idx) => {
          const isToday = date.toDateString() === today.toDateString();
          const dayEvents = events.filter(ev => new Date(ev.start_date).toDateString() === date.toDateString());
          return (
            <div
              key={idx}
              className={`relative min-h-[80px] sm:min-h-[100px] p-1 border border-gray-100 hover:bg-gray-50 transition
                ${currentMonth ? "bg-white" : "bg-gray-50 text-gray-400"}
                ${isToday ? "ring-2 ring-[#8d2578]" : ""}`}
              onClick={() => {
                // Only allow creating a new event if user is not a student (roleId !== 1)
                if (parseInt(roleId) === 1) return;
                setSelectedRange({ start: date, end: date });
                clearSelectedEvent();
                setShowModal(true);
              }}
              onMouseDown={() => {
                if (parseInt(roleId) === 1) return;
                setSelectedRange({ start: date, end: date });
              }}
              onMouseEnter={() => {
                if (parseInt(roleId) === 1) return;
                if (selectedRange?.start) {
                  setSelectedRange((prev) => ({ ...prev, end: date }));
                }
              }}
              onMouseUp={() => {
                if (parseInt(roleId) === 1) return;
                setShowModal(true);
              }}
            >
              <div className="absolute top-1 right-1 text-xs font-semibold">{date.getDate()}</div>
              <div className="mt-5 space-y-0.5 overflow-hidden">
                {dayEvents.slice(0, 2).map(ev => (
                  <div
                    key={ev.id}
                    className={`truncate px-2 py-0.5 rounded text-[10px] sm:text-xs font-medium cursor-pointer ${eventColor(ev.importance)}`}
                    title={ev.title}
                    onClick={(e) => {
                      e.stopPropagation(); // prevent triggering day click
                      selectEvent(ev);
                      // Always open modal. Students will see EventModal (read-only actions), others see EventForm for editing.
                      setShowModal(true);
                    }}
                  >
                    {ev.title}
                  </div>
                ))}

                {dayEvents.length > 2 && (
                  <span className="text-[8px] sm:text-[10px] text-gray-500">
                    +{dayEvents.length - 2} more
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderWeekView = () => {
    // Determine current week's start (Sunday) and days
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());

    const daysOfWeek = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      return d;
    });

    // Helper: minutes from midnight
    const getMinutesFromMidnight = (timeStr) => {
      if (!timeStr) return 0;
      const [hh, mm] = timeStr.split(":").map(Number);
      return hh * 60 + mm;
    };

    return (
      <div className="relative border border-gray-200 rounded-lg overflow-x-auto">
        {/* Header row with weekdays */}
        <div className="grid" style={{ gridTemplateColumns: "4rem repeat(7, 1fr)" }}>
          <div className="bg-gray-50 border-b border-gray-200" /> 
          {daysOfWeek.map((day) => {
            const isToday = day.toDateString() === today.toDateString();
            return (
              <div
                key={day}
                className={`py-2 text-center text-sm font-medium border-b border-gray-200
                  ${isToday ? "bg-indigo-50 text-indigo-600" : "bg-gray-50 text-gray-600"}`}
              >
                {day.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
              </div>
            );
          })}
        </div>

        {/* Time grid */}
        <div className="relative h-[calc(24*4rem)] overflow-y-auto">
          {Array.from({ length: 24 }).map((_, hr) => (
            <div
              key={hr}
              className="grid border-t border-gray-100"
              style={{ gridTemplateColumns: "4rem repeat(7, 1fr)" }}
            >
              {/* Hour label */}
              <div className="text-[10px] text-gray-500 text-right pr-1 pt-1">
                {hr === 0 ? "12 AM" : hr < 12 ? `${hr} AM` : hr === 12 ? "12 PM" : `${hr - 12} PM`}
              </div>
              {/* Hour cells */}
              {daysOfWeek.map((day) => {
                const isToday = day.toDateString() === today.toDateString();
                return (
                  <div
                    key={day}
                    className={`border-l border-gray-100 ${isToday ? "bg-indigo-50/50" : ""}`}
                    style={{ height: "4rem" }}
                  />
                );
              })}
            </div>
          ))}

          {/* Events in week */}
          {daysOfWeek.map((day, dayIndex) => {
            const dayEvents = events.filter(
              ev => new Date(ev.start_date).toDateString() === day.toDateString()
            );

            return dayEvents.map(ev => {
              const startMin = getMinutesFromMidnight(ev.start_time);
              const endMin = getMinutesFromMidnight(ev.end_time);
              const top = (startMin / (24 * 60)) * 100;
              const height = ((endMin - startMin) / (24 * 60)) * 100;

              return (
                <div
                  key={ev.id}
                  className={`absolute rounded px-2 py-1 text-xs shadow ${eventColor(ev.importance)}`}
                  style={{
                    top: `calc(${top}% - 1px)`,
                    height: `calc(${height}% - 2px)`,
                    left: `calc((100% - 4rem) / 7 * ${dayIndex} + 4rem)`,
                    width: `calc((100% - 4rem) / 7 - 0.25rem)`,
                    minHeight: "1.5rem",
                  }}
                >
                  <div className="font-medium truncate">{ev.title}</div>
                  <div className="text-[10px] text-gray-600">
                    {ev.start_time} – {ev.end_time}
                  </div>
                </div>
              );
            });
          })}
        </div>
      </div>
    );
  };

  const renderDayView = () => {
    // Filter for selected date
    const eventsToday = events.filter(
      ev => new Date(ev.start_date).toDateString() === currentDate.toDateString()
    );

    // Helper: minutes from midnight
    const getMinutesFromMidnight = (timeStr) => {
      if (!timeStr) return 0;
      const [hh, mm] = timeStr.split(":").map(Number);
      return hh * 60 + mm;
    };

    return (
      <div className="relative flex border border-gray-200 rounded-lg overflow-hidden">
        {/* Time labels column */}
        <div className="w-14 flex-shrink-0 bg-gray-50 border-r border-gray-200">
          {Array.from({ length: 24 }).map((_, hr) => (
            <div key={hr} className="h-16 relative">
              <span className="absolute top-0 right-1 text-[10px] text-gray-500">
                {hr === 0
                  ? "12 AM"
                  : hr < 12
                  ? `${hr} AM`
                  : hr === 12
                  ? "12 PM"
                  : `${hr - 12} PM`}
              </span>
            </div>
          ))}
        </div>

        {/* Main day grid */}
        <div className="flex-1 relative">
          {/* Hour rows */}
          {Array.from({ length: 24 }).map((_, hr) => (
            <div
              key={hr}
              className="h-16 border-t border-gray-100"
            ></div>
          ))}

          {/* Events */}
          {eventsToday.map(ev => {
            const startMin = getMinutesFromMidnight(ev.start_time);
            const endMin = getMinutesFromMidnight(ev.end_time);
            const top = (startMin / (24 * 60)) * 100;
            const height = ((endMin - startMin) / (24 * 60)) * 100;

            return (
              <div
                key={ev.id}
                className={`absolute left-[4rem] right-2 rounded px-2 py-1 text-xs shadow ${eventColor(ev.importance)}`}
                style={{
                  top: `${top}%`,
                  height: `${height}%`,
                  minHeight: "1.5rem",
                }}
              >
                <div className="font-medium truncate">{ev.title}</div>
                <div className="text-[10px] text-gray-600">
                  {ev.start_time} – {ev.end_time}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderNav = () => (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-gray-50 p-2 rounded-lg mb-4 shadow-sm">
      <div className="flex items-center gap-2 flex-wrap">
        <button onClick={prevMonth} className="p-1 hover:bg-gray-200 rounded w-5.5">‹</button>
        <button onClick={nextMonth} className="p-1 hover:bg-gray-200 rounded w-5.5">›</button>
        <h2 className="text-sm sm:text-lg font-semibold">{monthName} {year}</h2>
        <button onClick={resetToday} className="text-xs sm:text-sm px-2 py-1 rounded bg-white border hover:bg-gray-100">Today</button>
      </div>
      <div className="flex gap-1 flex-wrap">
        {["day", "week", "month"].map(mode => (
          <button
            key={mode}
            onClick={() => setView(mode)}
            className={`px-3 py-1 rounded text-xs sm:text-sm capitalize ${
              view === mode
                ? "bg-[#8d2578] text-white"
                : "bg-white border text-gray-700 hover:bg-gray-100"
            }`}
          >
            {mode}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <section className="py-6">
        <div className="max-w-7xl mx-auto px-4">
          {/* Nav bar */}
          {renderNav()}
          {/* View rendering */}
          {view === "month" && renderMonthView()}
          {view === "week" && renderWeekView()}
          {view === "day" && renderDayView()}
        </div>
      </section>

      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-white p-6 rounded-lg w-full shadow-lg relative max-w-2xl">
            <button
              onClick={() => {
                setShowModal(false);
                setSelectedEvent(null);
              }}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition"
            >
              ✕
            </button>

            {/* If a student clicked an event, show EventModal (read-only details/actions). If non-student and editing/creating, show EventForm. */}
            {parseInt(roleId) === 1 && selectedEvent ? (
              <EventModal
                event={selectedEvent}
                onClose={() => {
                  setShowModal(false);
                  setSelectedEvent(null);
                }}
                setSnackbar={setSnackbar}
                roleId={roleId}
              />
            ) : (
              <>
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                  {selectedEvent ? "Edit Event" : "Create New Event"}
                </h2>
                <EventForm
                  mode={selectedEvent ? "update" : "create"}
                  initialData={selectedEvent}
                  selectedDate={selectedRange}
                  onClose={() => {
                    setShowModal(false);
                    setSelectedEvent(null);
                  }}
                  onSuccess={(success, msg) => {
                    setSnackbar({
                      open: true,
                      message: msg || (selectedEvent ? "Event updated successfully!" : "Event created successfully!"),
                      type: success ? "success" : "error",
                    });

                    setShowModal(false);
                    setSelectedEvent(null);

                    const user = JSON.parse(localStorage.getItem("user"));
                    fetchEventsByOrganization(user.organization_id)
                      .then((data) => setEvents(data))
                      .catch(console.error);
                  }}
                />
              </>
            )}
          </div>
        </div>
      )}

      {snackbar.open && (
        <Snackbar
          message={snackbar.message}
          type={snackbar.type}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        />
      )}
    </>
  );
};

export default Calendar;