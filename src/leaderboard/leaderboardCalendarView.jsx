
import { useState } from "react";

function getDateKey(year, month, day) {
    return [
        year,
        String(month + 1).padStart(2, "0"),
        String(day).padStart(2, "0")
    ].join("-");
}

function Calendar({
    todayDateKey,
    selectedDateKey,
    availableDates,
    onDateChange
}) {
    const [displayedMonth, setDisplayedMonth] = useState(() => {
        const initialDateKey = selectedDateKey || todayDateKey;
        const [year, month] = initialDateKey.split("-").map(Number);

        return new Date(Date.UTC(year, month - 1, 1));
    });

    const year = displayedMonth.getUTCFullYear();
    const month = displayedMonth.getUTCMonth();

    const today = new Date(`${todayDateKey}T00:00:00Z`);

    const currentMonth = new Date(
        Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1)
    );

    const isCurrentMonth =
        year === currentMonth.getUTCFullYear() &&
        month === currentMonth.getUTCMonth();

    const availableDateKeys = new Set(
        availableDates.map((date) => date.dateKey)
    );

    const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
    const mondayFirstOffset = (firstWeekday + 6) % 7;

    const daysInMonth = new Date(
        Date.UTC(year, month + 1, 0)
    ).getUTCDate();

    const calendarCells = [
        ...Array(mondayFirstOffset).fill(null),
        ...Array.from({ length: daysInMonth }, (_, index) => index + 1)
    ];

    const monthLabel = new Intl.DateTimeFormat(undefined, {
        month: "long",
        year: "numeric",
        timeZone: "UTC"
    }).format(displayedMonth);

    function showPreviousMonth() {
        setDisplayedMonth(new Date(Date.UTC(year, month - 1, 1)));
    }

    function showNextMonth() {
        if (!isCurrentMonth) {
            setDisplayedMonth(new Date(Date.UTC(year, month + 1, 1)));
        }
    }

    return (
        <div className="leaderboard-calendar">
            <div className="leaderboard-calendar-header">
                <button
                    type="button"
                    className="leaderboard-calendar-nav"
                    onClick={showPreviousMonth}
                    aria-label="Previous month"
                >
                    ‹
                </button>

                <h2>{monthLabel}</h2>

                <button
                    type="button"
                    className="leaderboard-calendar-nav"
                    onClick={showNextMonth}
                    disabled={isCurrentMonth}
                    aria-label="Next month"
                >
                    ›
                </button>
            </div>

            <div className="leaderboard-calendar-grid">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                    (weekday) => (
                        <div
                            className="leaderboard-calendar-weekday"
                            key={weekday}
                        >
                            {weekday}
                        </div>
                    )
                )}

                {calendarCells.map((day, index) => {
                    if (day === null) {
                        return (
                            <div
                                className="leaderboard-calendar-empty"
                                key={`empty-${index}`}
                            />
                        );
                    }

                    const dateKey = getDateKey(year, month, day);
                    const isAvailable = availableDateKeys.has(dateKey);
                    const isToday = dateKey === todayDateKey;
                    const isSelected = dateKey === selectedDateKey;

                    return (
                        <button
                            type="button"
                            key={dateKey}
                            className={[
                                "leaderboard-calendar-day",
                                isAvailable
                                    ? "leaderboard-calendar-day-available"
                                    : "leaderboard-calendar-day-unavailable",
                                isToday ? "leaderboard-calendar-day-today" : "",
                                isSelected
                                    ? "leaderboard-calendar-day-selected"
                                    : ""
                            ].join(" ")}
                            disabled={!isAvailable}
                            onClick={() => onDateChange(dateKey)}
                            aria-label={`${day} ${monthLabel}${
                                isToday ? ", today" : ""
                            }${
                                isSelected ? ", currently selected" : ""
                            }${
                                isAvailable
                                    ? ", results available"
                                    : ", no results"
                            }`}
                            aria-current={isSelected ? "date" : undefined}
                            aria-pressed={isSelected}
                        >
                            {day}

                            {isToday && (
                                <span className="leaderboard-calendar-today-label">
                                    Today
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            <div className="leaderboard-calendar-legend">
                <span>
                    <i className="calendar-legend-available" />
                    Results available
                </span>

                <span>
                    <i className="calendar-legend-unavailable" />
                    No results
                </span>
            </div>
        </div>
    );
}

function BackToMenu({ onClick }) {
    return (
        <button
            type="button"
            className="content-back-link"
            onClick={onClick}
        >
            ← Back to leaderboard options
        </button>
    );
}

export default function LeaderboardCalendarView({
    todayDateKey,
    selectedDateKey,
    availableDates,
    datesLoading,
    datesError,
    onDateChange,
    onRetryDates,
    onBackToMenu
}) {
    return (
        <section className="content-panel">
            <BackToMenu onClick={onBackToMenu} />

            <p className="leaderboard-eyebrow">DAILY CHALLENGES</p>

            <h1>Select a day</h1>

            <p className="leaderboard-description">
                Choose a highlighted date to view its Daily
                leaderboard.
            </p>

            {datesLoading && (
                <p className="leaderboard-status" role="status">
                    Loading available dates...
                </p>
            )}

            {!datesLoading && datesError && (
                <div className="leaderboard-status">
                    <p className="leaderboard-error" role="alert">
                        {datesError}
                    </p>

                    <button
                        type="button"
                        className="leaderboard-button"
                        onClick={onRetryDates}
                    >
                        Try again
                    </button>
                </div>
            )}

            {!datesLoading &&
                !datesError &&
                availableDates.length === 0 && (
                    <p className="leaderboard-empty" role="status">
                        No Daily leaderboard results are available yet.
                        Completed Daily challenges will appear here.
                    </p>
                )}

            {!datesLoading &&
                !datesError &&
                availableDates.length > 0 && (
                    <Calendar
                        todayDateKey={todayDateKey}
                        selectedDateKey={selectedDateKey}
                        availableDates={availableDates}
                        onDateChange={onDateChange}
                    />
                )}
        </section>
    );
}
