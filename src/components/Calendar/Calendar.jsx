import React, { useEffect, useState } from "react";
import Breadcrumb from "../Breadcrumbs/Breadcrumb";
import { fetchEventsByOrganization } from "../../api/eventsAPI";

const Calendar = () => {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(new Date(today));
  const [view, setView] = useState("month"); // "day" | "week" | "month"
  const [events, setEvents] = useState([]);

  // Format month and year
  const monthName = currentDate.toLocaleString("default", { month: "long" });
  const year = currentDate.getFullYear();

  // First day of the month
  const firstDay = new Date(year, currentDate.getMonth(), 1);
  const lastDay = new Date(year, currentDate.getMonth() + 1, 0);

  // Create array of dates to display
  const daysInMonth = [];
  const firstDayIndex = firstDay.getDay(); // 0=Sun, 6=Sat
  const totalDays = lastDay.getDate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    const organizationId = user?.organization_id;
    if (organizationId) {
      fetchEventsByOrganization(organizationId)
        .then((data) => {
          setEvents(data);
          console.log("Fetched events:", data);
        })
        .catch((error) => {
          console.error("Error fetching events:", error);
        });
    } else {
      console.error("No organization_id found in user data.");
    }
  }, []);

  // Fill in previous month's trailing days
  for (let i = firstDayIndex; i > 0; i--) {
    daysInMonth.push({
      day: new Date(year, currentDate.getMonth(), 1 - i),
      currentMonth: false,
    });
  }

  // Current month days
  for (let i = 1; i <= totalDays; i++) {
    daysInMonth.push({
      day: new Date(year, currentDate.getMonth(), i),
      currentMonth: true,
    });
  }

  // Fill in next month’s leading days (to complete weeks)
  const nextDays = 42 - daysInMonth.length; // 6 weeks grid
  for (let i = 1; i <= nextDays; i++) {
    daysInMonth.push({
      day: new Date(year, currentDate.getMonth() + 1, i),
      currentMonth: false,
    });
  }

  // Handlers
  const prevMonth = () =>
    setCurrentDate(
      new Date(year, currentDate.getMonth() - 1, currentDate.getDate())
    );

  const nextMonth = () =>
    setCurrentDate(
      new Date(year, currentDate.getMonth() + 1, currentDate.getDate())
    );

  const resetToday = () => setCurrentDate(new Date(today));

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // ====== RENDER LOGIC ======
  const renderCalendar = () => {
    if (view === "month") {
      return (
        <>
          {/* Week days header */}
          <div className="grid grid-cols-7 border-b bg-[#3a203f] border-gray-200 rounded-tl-2xl rounded-tr-2xl">
            {weekDays.map((day) => (
              <div
                key={day}
                className="p-3.5 flex justify-center font-medium text-gray-50"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar days */}
          <div className="grid grid-cols-7 divide-gray-200 border border-gray-200 shadow-sm">
            {daysInMonth.map(({ day, currentMonth }, index) => {
              const isToday =
                day.toDateString() === today.toDateString() && currentMonth;

              // Filter events for this day
              const dayEvents = events.filter(event => {
                const eventDate = new Date(event.start_date);
                return eventDate.toDateString() === day.toDateString();
              });

              // Glow if today and has events
              const glowClass =
                isToday && dayEvents.length > 0
                  ? "shadow-green-500 shadow-2xl animate-pulse"
                  : "";

              return (
                <div
                  key={index}
                  className={`p-3.5 min-h-[90px] flex flex-col items-start transition-all duration-300 border 
                    ${currentMonth ? "text-gray-900 bg-white" : "text-gray-400 bg-gray-50"} 
                    ${isToday ? "bg-[#ffd2d2]" : "hover:bg-gray-200"} 
                    ${glowClass}`}
                >
                  {/* Day number */}
                  <span
                    className={`text-sx font-medium w-7 h-7 flex items-center justify-center rounded-full mb-1
                      ${isToday ? "bg-[#d47288] text-white" : ""}`}
                  >
                    {day.getDate()}
                  </span>

                  {/* Events of the day */}
                  <div className="flex flex-col gap-1 w-full">
                    {dayEvents.map(event => (
                      <span
                        key={event.id}
                        className="text-xs font-semibold text-[#B22543] truncate"
                        title={event.title}
                      >
                        {event.title}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

        </>
      );
    }

    if (view === "day") {
      return (
        <div className="flex flex-col gap-4">
          {Array.from({ length: 7 }).map((_, i) => {
            const date = new Date(currentDate);
            date.setDate(currentDate.getDate() + i);

            const isToday = date.toDateString() === today.toDateString();
            const weekDay = weekDays[date.getDay()];
            const monthName = date.toLocaleString("default", { month: "long" });
            const year = date.getFullYear();

            // Filter events for this day
            const dayEvents = events.filter(event => {
              // Adjust property name if needed
              const eventDate = new Date(event.start_date);
              return eventDate.toDateString() === date.toDateString();
            });

            // Add glowing green shadow if today and has events
            const glowClass = isToday && dayEvents.length > 0
              ? "shadow-green-500 shadow-2xl animate-pulse"
              : "";

            return (
              <div
                key={i}
                className={`p-8 border border-gray-200 rounded-lg  ${
                  isToday ? "bg-[#ffd2d2]" : "bg-white"
                } ${glowClass}`}
              >
                <h3 className="text-lg font-semibold mb-2">
                  {weekDay}, {monthName} {date.getDate()}, {year}
                </h3>
                {dayEvents.length > 0 ? (
                  <ul className="space-y-2">
                    {dayEvents.map(event => (
                      <li key={event.id} className="p-3 bg-gray-100 rounded flex flex-col">
                        <span className="font-semibold text-[#B22543]">{event.title}</span>
                        <span className="text-xs text-gray-600">{event.start_time || new Date(event.start_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {event.end_time || new Date(event.start_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} </span>
                        {event.description && (
                          <span className="text-gray-700 mt-1">{event.description}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 mt-2">No events</p>
                )}
              </div>
            );
          })}
        </div>
      );
    }
  };

  return (
    <>
      <Breadcrumb pageName="Calendar" />
      {/* ====== Calendar Section Start ====== */}
      <section className="relative py-8 sm:p-8 border-2 border-gray-200 rounded-lg bg-white shadow-md">
        <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 xl:px-14">
          {/* Header */}
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-4">
              <h5 className="text-xl leading-8 font-semibold text-gray-900">
                {monthName} {year}
              </h5>
              <div className="flex items-center gap-2">
                <button
                  onClick={resetToday}
                  className="hidden md:flex py-2 pl-1.5 pr-3 rounded-md bg-gray-50 border border-gray-300 items-center gap-1.5 text-xs font-medium text-gray-900 transition-all duration-500 hover:bg-gray-100 "
                >
                  Today
                </button>
                <button
                  onClick={prevMonth}
                  className="text-gray-500 rounded w-10 transition-all text-3xl duration-300 hover:bg-[#FA5F81] hover:text-[#B22543]"
                >
                  ‹
                </button>
                <button
                  onClick={nextMonth}
                  className="text-gray-500 rounded w-10 transition-all text-3xl duration-300 hover:bg-[#FA5F81] hover:text-[#B22543]"
                >
                  ›
                </button>
              </div>
            </div>
            {/* View toggle buttons */}
            <div className="flex items-center gap-2">
              {["day", "month"].map((mode) => (
                <button
                  key={mode}
                  onClick={() => setView(mode)}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition-all duration-300 border ${
                    view === mode
                      ? "bg-[#B22543] text-white border-[#B22543]"
                      : "bg-white text-gray-600 border-gray-300 hover:bg-gray-100"
                  }`}
                >
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </button>
              ))}
            </div>
          </div>
          {/* Render selected view */}
          {renderCalendar()}
        </div>
      </section>
    </>
  );
};

export default Calendar;

