// src/components/bookings/BookingCalendar.jsx
import React, { useState, useMemo } from 'react';
import { AlertTriangle } from 'lucide-react';

const DAYS_OF_WEEK = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

/**
 * Formate une date en YYYY-MM-DD en tenant compte du fuseau horaire local
 */
const formatDateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const BookingCalendar = ({
  checkIn,
  checkOut,
  onSelectDates,
  disabledRanges = [],
  errorMessage,
  setErrorMessage
}) => {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const [currentYear, setCurrentYear] = useState(() => today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(() => today.getMonth());
  const [hoverDate, setHoverDate] = useState(null);

  // Ensemble des dates réservées pour recherche rapide O(1)
  const isDateBooked = (dateStr) => {
    const target = new Date(dateStr);
    return disabledRanges.some((range) => {
      const start = new Date(range.check_in);
      const end = new Date(range.check_out);
      return target >= start && target < end;
    });
  };

  // Vérifie si une période [startStr, endStr] traverse une date déjà réservée
  const rangeHasConflict = (startStr, endStr) => {
    const start = new Date(startStr);
    const end = new Date(endStr);
    return disabledRanges.some((range) => {
      const bookedStart = new Date(range.check_in);
      const bookedEnd = new Date(range.check_out);
      return start < bookedEnd && end > bookedStart;
    });
  };

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const isPrevDisabled =
    currentYear === today.getFullYear() && currentMonth <= today.getMonth();

  // Construction de la grille du mois
  const daysInMonth = useMemo(() => {
    const firstDayIndex = (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7; // Lundi = 0
    const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();

    const days = [];
    // Jours vides au début
    for (let i = 0; i < firstDayIndex; i++) {
      days.push(null);
    }
    // Jours réels
    for (let d = 1; d <= totalDays; d++) {
      const dateObj = new Date(currentYear, currentMonth, d);
      days.push(dateObj);
    }
    return days;
  }, [currentYear, currentMonth]);

  const handleDateClick = (dateObj) => {
    if (!dateObj) return;
    const dateStr = formatDateKey(dateObj);

    if (dateObj < today) {
      if (setErrorMessage) setErrorMessage("Vous ne pouvez pas choisir une date passée.");
      return;
    }

    if (isDateBooked(dateStr)) {
      if (setErrorMessage) setErrorMessage("Cette date est déjà réservée.");
      return;
    }

    if (setErrorMessage) setErrorMessage(null);

    // Cas 1 : Aucune date ou les deux sont déjà choisies -> nouvelle arrivée
    if (!checkIn || (checkIn && checkOut)) {
      onSelectDates(dateStr, '');
      return;
    }

    // Cas 2 : checkIn existe, mais pas checkOut
    if (checkIn && !checkOut) {
      if (dateStr === checkIn) {
        // Clic sur la même date -> désélectionne
        onSelectDates('', '');
        return;
      }

      if (dateStr < checkIn) {
        // Date antérieure -> devient la nouvelle date d'arrivée
        onSelectDates(dateStr, '');
        return;
      }

      // Date postérieure -> vérifie les conflits
      if (rangeHasConflict(checkIn, dateStr)) {
        if (setErrorMessage) {
          setErrorMessage("La période sélectionnée contient des dates déjà réservées.");
        }
        return;
      }

      onSelectDates(checkIn, dateStr);
    }
  };

  return (
    <div className="w-full bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-sm">
      {/* Navigation du mois */}
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-base font-bold text-slate-800">
          {MONTH_NAMES[currentMonth]} {currentYear}
        </h4>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrevMonth}
            disabled={isPrevDisabled}
            className="p-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
            aria-label="Mois précédent"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            className="p-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            aria-label="Mois suivant"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* En-têtes des jours */}
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-400 mb-2">
        {DAYS_OF_WEEK.map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Grille des jours */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {daysInMonth.map((dateObj, idx) => {
          if (!dateObj) {
            return <div key={`empty-${idx}`} className="h-9" />;
          }

          const dateStr = formatDateKey(dateObj);
          const isPast = dateObj < today;
          const isBooked = isDateBooked(dateStr);
          const isCheckIn = checkIn === dateStr;
          const isCheckOut = checkOut === dateStr;

          // Est-ce dans la plage sélectionnée ?
          const isInSelectedRange =
            checkIn && checkOut && dateStr > checkIn && dateStr < checkOut;

          // Est-ce dans la plage de prévisualisation au survol ?
          const isInHoverRange =
            checkIn &&
            !checkOut &&
            hoverDate &&
            dateStr > checkIn &&
            dateStr <= hoverDate &&
            !rangeHasConflict(checkIn, hoverDate);

          const isClickable = !isPast && !isBooked;

          let btnClass = 'text-slate-700 hover:bg-indigo-50 hover:text-indigo-600';
          if (isPast) {
            btnClass = 'text-slate-300 cursor-not-allowed bg-slate-50/50';
          } else if (isBooked) {
            btnClass = 'text-rose-400 bg-rose-50/60 line-through cursor-not-allowed font-medium';
          } else if (isCheckIn || isCheckOut) {
            btnClass = 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-200 scale-105 z-10';
          } else if (isInSelectedRange) {
            btnClass = 'bg-indigo-100 text-indigo-800 font-semibold rounded-none';
          } else if (isInHoverRange) {
            btnClass = 'bg-indigo-50 text-indigo-700 rounded-none';
          }

          return (
            <button
              key={dateStr}
              type="button"
              disabled={!isClickable}
              onClick={() => handleDateClick(dateObj)}
              onMouseEnter={() => {
                if (checkIn && !checkOut && !isPast && !isBooked) {
                  setHoverDate(dateStr);
                }
              }}
              onMouseLeave={() => setHoverDate(null)}
              className={`h-9 w-full flex items-center justify-center rounded-xl text-xs sm:text-sm font-medium transition-all duration-150 relative ${btnClass}`}
              title={
                isBooked
                  ? 'Déjà réservé'
                  : isPast
                  ? 'Date passée'
                  : isCheckIn
                  ? 'Date d\'arrivée'
                  : isCheckOut
                  ? 'Date de départ'
                  : dateStr
              }
            >
              <span>{dateObj.getDate()}</span>
              {isBooked && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-rose-400" />
              )}
            </button>
          );
        })}
      </div>

      {/* Message d'erreur s'il y a conflit */}
      {errorMessage && (
        <div className="mt-3 p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Légende du calendrier */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
          <span>Sélectionné</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-100" />
          <span>Séjour</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-200" />
          <span>Indisponible</span>
        </div>
        {(checkIn || checkOut) && (
          <button
            type="button"
            onClick={() => onSelectDates('', '')}
            className="text-xs text-rose-500 hover:text-rose-700 font-semibold underline ml-auto"
          >
            Effacer les dates
          </button>
        )}
      </div>
    </div>
  );
};

export default BookingCalendar;
