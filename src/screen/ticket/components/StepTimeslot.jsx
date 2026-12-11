import { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Calendar,
} from 'lucide-react';
import { DEFAULT_PRIMARY_COLOR } from '../../../theme/themes';

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

/**
 * Formate le nom du mois et de l'année (ex: "novembre 2026")
 */
function formatMonthYear(date) {
  const str = date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Formate la date longue en français (ex: "Vendredi 20 novembre 2026")
 */
function formatFullDate(isoString) {
  if (!isoString) return '';
  const [y, m, d] = isoString.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const formatted = date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

/**
 * Étape Créneau : Zéro Scroll garanti
 * Calendrier mensuel et Sélecteur d'heure côte-à-côte
 */
export default function StepTimeslot({
  selectedDate,
  setSelectedDate,
  selectedTime,
  setSelectedTime,
  dayAvailability = null,
  dayLoading = false,
  theme,
}) {
  const primaryColor = theme?.colors?.primary || DEFAULT_PRIMARY_COLOR;
  const today = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now;
  }, []);

  // Mois affiché dans le calendrier
  const [currentMonthDate, setCurrentMonthDate] = useState(() => {
    if (selectedDate) {
      const [y, m] = selectedDate.split('-').map(Number);
      return new Date(y, m - 1, 1);
    }
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();

  const handlePrevMonth = () => {
    setCurrentMonthDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonthDate(new Date(year, month + 1, 1));
  };

  // Calcul des jours du calendrier (grille de 7 colonnes L M M J V S D)
  const calendarGrid = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const startDayIndex = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const cells = [];

    // Jours du mois précédent
    for (let i = startDayIndex - 1; i >= 0; i--) {
      const dayNum = daysInPrevMonth - i;
      const prevDate = new Date(year, month - 1, dayNum);
      const iso = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      cells.push({
        dayNumber: dayNum,
        iso,
        isCurrentMonth: false,
        isPast: prevDate < today,
        isSunday: prevDate.getDay() === 0,
      });
    }

    // Jours du mois courant
    for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
      const thisDate = new Date(year, month, dayNum);
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      cells.push({
        dayNumber: dayNum,
        iso,
        isCurrentMonth: true,
        isPast: thisDate < today,
        isSunday: thisDate.getDay() === 0,
        isToday: thisDate.getTime() === today.getTime(),
      });
    }

    // Jours du mois suivant
    const remaining = (7 - (cells.length % 7)) % 7;
    for (let dayNum = 1; dayNum <= remaining; dayNum++) {
      const nextDate = new Date(year, month + 1, dayNum);
      const iso = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      cells.push({
        dayNumber: dayNum,
        iso,
        isCurrentMonth: false,
        isPast: false,
        isSunday: nextDate.getDay() === 0,
      });
    }

    const weeks = [];
    for (let i = 0; i < cells.length; i += 7) {
      weeks.push(cells.slice(i, i + 7));
    }
    return weeks;
  }, [year, month, today]);

  // Initialisation par défaut avec aujourd'hui ou demain
  useMemo(() => {
    if (!selectedDate) {
      const initDate = new Date(today);
      if (initDate.getDay() === 0) {
        initDate.setDate(initDate.getDate() + 1);
      }
      const iso = `${initDate.getFullYear()}-${String(initDate.getMonth() + 1).padStart(2, '0')}-${String(initDate.getDate()).padStart(2, '0')}`;
      setSelectedDate(iso);
    }
  }, [selectedDate, today, setSelectedDate]);

  const openingTime = dayAvailability?.heureOuverture || '08:00';
  const closingTime = dayAvailability?.heureFermeture || '18:00';
  const isFerie = Boolean(dayAvailability?.isFerie);
  const isGestionnaireAbsent = Boolean(dayAvailability?.isGestionnaireAbsent);
  // Heures absentes = agence fermée / horaires non configurés ce jour-là
  const isClosed = Boolean(dayAvailability) && (!dayAvailability?.heureOuverture || !dayAvailability?.heureFermeture);
  const isDayBlocked = isFerie || isGestionnaireAbsent || isClosed;

  // Calcul dynamique des heures ouvrées disponibles (ex: 08 à 18)
  const availableHoursList = useMemo(() => {
    const [openH] = openingTime.split(':').map(Number);
    const [closeH] = closingTime.split(':').map(Number);
    const list = [];
    for (let h = openH; h <= closeH; h++) {
      list.push(String(h).padStart(2, '0'));
    }
    return list;
  }, [openingTime, closingTime]);

  const currentHourPart = selectedTime?.includes(':') ? selectedTime.split(':')[0] : '';
  const currentMinutePart = selectedTime?.includes(':') ? selectedTime.split(':')[1] : '';

  const handleSelectHour = (hourStr) => {
    const minStr = currentMinutePart || '00';
    setSelectedTime(`${hourStr}:${minStr}`);
  };

  const handleSelectMinute = (minuteStr) => {
    const hourStr = currentHourPart || availableHoursList[0] || '08';
    setSelectedTime(`${hourStr}:${minuteStr}`);
  };

  const todayIso = useMemo(() => {
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  }, [today]);

  const isSelectedDateToday = selectedDate === todayIso;

  // Heure actuelle pour contrôler les créneaux futurs
  const now = new Date();
  const currentH = now.getHours();
  const currentM = now.getMinutes();
  const currentTimeStr = `${String(currentH).padStart(2, '0')}:${String(currentM).padStart(2, '0')}`;

  const isTimeInPast = isSelectedDateToday && Boolean(selectedTime && selectedTime <= currentTimeStr);
  const isTimeOutOfRange = Boolean(
    selectedTime && (selectedTime < openingTime || selectedTime > closingTime)
  );

  return (
    <div className="min-h-full sm:h-full flex flex-col justify-between space-y-2.5 animate-in fade-in-50 duration-200">
      {/* ── 1. EN-TÊTE COMPACT ── */}
      <div className="shrink-0">
        <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight leading-tight">
          Choisissez la date et l'heure
        </h3>
        <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
          Sélectionnez un jour dans le calendrier puis choisissez l'heure souhaitée de votre visite.
        </p>
      </div>

      {/* ── 2. GRILLE 2 COLONNES CÔTE-À-CÔTE (ZÉRO SCROLL) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 items-stretch flex-1">
        {/* ── COLONNE GAUCHE : CALENDRIER MENSUEL ── */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-3 sm:p-3.5 shadow-2xs select-none flex flex-col justify-between">
          {/* Navigation Mois / Année */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 shrink-0">
            <span className="text-xs sm:text-sm font-bold text-slate-900 capitalize tracking-tight flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {formatMonthYear(currentMonthDate)}
            </span>

            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                title="Mois précédent"
                aria-label="Mois précédent"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                title="Mois suivant"
                aria-label="Mois suivant"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* En-têtes jours de semaine (L M M J V S D) */}
          <div className="grid grid-cols-7 text-center pt-2 pb-1 text-[11px] font-bold text-slate-400 shrink-0">
            {WEEKDAYS.map((w, idx) => (
              <div key={idx} className="py-0.5">
                {w}
              </div>
            ))}
          </div>

          {/* Grille des jours */}
          <div className="space-y-0.5 flex-1 flex flex-col justify-around">
            {calendarGrid.map((week, wIdx) => {
              const weekContainsSelected = week.some((c) => c.iso === selectedDate);

              return (
                <div
                  key={wIdx}
                  className={`grid grid-cols-7 text-center rounded-lg transition-all ${
                    weekContainsSelected ? 'border border-emerald-300/80 bg-emerald-50/20' : ''
                  }`}
                >
                  {week.map((cell) => {
                    const isSelected = selectedDate === cell.iso;
                    const isDisabled = cell.isPast || cell.isSunday;

                    return (
                      <button
                        key={cell.iso}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => {
                          setSelectedDate(cell.iso);
                          setSelectedTime('');
                        }}
                        className={`h-7 sm:h-8 w-full flex items-center justify-center font-semibold text-[11px] sm:text-xs rounded-md transition-all relative ${
                          isDisabled
                            ? 'text-slate-300 opacity-30 cursor-not-allowed'
                            : isSelected
                            ? 'text-white font-extrabold shadow-2xs scale-105 z-10'
                            : cell.isCurrentMonth
                            ? 'text-slate-700 hover:bg-slate-100/80 cursor-pointer font-bold'
                            : 'text-slate-300 hover:bg-slate-50 cursor-pointer'
                        }`}
                        style={isSelected ? { backgroundColor: primaryColor } : undefined}
                      >
                        {cell.dayNumber}
                        {cell.isToday && !isSelected && (
                          <span
                            className="absolute bottom-0.5 w-1 h-1 rounded-full"
                            style={{ backgroundColor: primaryColor }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* ── COLONNE DROITE : SÉLECTEUR D'HEURE & STATUT ── */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-3 sm:p-4 shadow-2xs flex flex-col justify-between space-y-3">
          {/* 1. Date Choisie */}
          <div>
            <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">
              Date choisie
            </span>
            <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 mt-0.5">
              {formatFullDate(selectedDate)}
            </h4>
          </div>

          {/* 2. Statut Agence (férié, absent, fermé ou ouvert) */}
          {dayLoading ? (
            <div className="flex items-center gap-2 py-2 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 animate-pulse">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600 shrink-0" />
              <span>Vérification…</span>
            </div>
          ) : isClosed ? (
            <div className="p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold leading-tight">Agence fermée</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Aucun rendez-vous possible ce jour. Choisissez une autre date.
                </p>
              </div>
            </div>
          ) : isFerie ? (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200/80 text-rose-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold leading-tight">Agence fermée (Jour férié)</p>
                <p className="text-[11px] text-rose-600 mt-0.5">
                  {dayAvailability?.ferieLibelle || 'Aucun rendez-vous possible ce jour.'}
                </p>
              </div>
            </div>
          ) : isGestionnaireAbsent ? (
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold leading-tight">Conseiller indisponible</p>
                <p className="text-[11px] text-amber-700 mt-0.5">
                  Le conseiller est absent ce jour-là.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 text-emerald-900 text-xs flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="text-[11px] font-bold">Ouvert</span>
              </div>
              <span className="text-[11px] font-extrabold text-emerald-800">
                {openingTime} à {closingTime}
              </span>
            </div>
          )}

          {/* 3. Carte Récapitulatif Heure */}
          {!isDayBlocked && (
            <div className="space-y-3 flex-1 flex flex-col justify-center">
              <div className="p-2.5 sm:p-3 rounded-xl bg-slate-50/90 border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white shadow-2xs"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400 block">
                      Heure choisie
                    </span>
                    <p className="text-base sm:text-lg font-black text-slate-900 tracking-tight leading-tight">
                      {selectedTime ? selectedTime : '-- : --'}
                    </p>
                  </div>
                </div>

                {selectedTime && (
                  isTimeInPast ? (
                    <span className="text-[10px] font-bold text-rose-700 bg-rose-100/80 px-2 py-0.5 rounded-md border border-rose-200">
                      Heure passée
                    </span>
                  ) : isTimeOutOfRange ? (
                    <span className="text-[10px] font-bold text-rose-700 bg-rose-100/80 px-2 py-0.5 rounded-md border border-rose-200">
                      Hors horaires
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-md border border-emerald-200/80">
                      Valide
                    </span>
                  )
                )}
              </div>

              {/* 4. Menus Sélecteurs Heure & Minute */}
              <div>
                <label className="text-[11px] font-bold text-slate-800 block mb-1">
                  Heure de visite <span className="text-rose-500">*</span>
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <select
                      value={currentHourPart}
                      onChange={(e) => handleSelectHour(e.target.value)}
                      className="w-full h-9 sm:h-10 px-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 cursor-pointer shadow-2xs"
                    >
                      <option value="" disabled>
                        Heure…
                      </option>
                      {availableHoursList.map((h) => {
                        const isPast = isSelectedDateToday && Number(h) < currentH;
                        return (
                          <option key={h} value={h} disabled={isPast} className={isPast ? 'text-slate-300 bg-slate-50' : ''}>
                            {h} h
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <select
                      value={currentMinutePart}
                      onChange={(e) => handleSelectMinute(e.target.value)}
                      className="w-full h-9 sm:h-10 px-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 cursor-pointer shadow-2xs"
                    >
                      <option value="" disabled>
                        Minute…
                      </option>
                      {Array.from({ length: 60 }, (_, m) => String(m).padStart(2, '0')).map((m) => {
                        const isPast = isSelectedDateToday && Number(currentHourPart) === currentH && Number(m) <= currentM;
                        return (
                          <option key={m} value={m} disabled={isPast} className={isPast ? 'text-slate-300 bg-slate-50' : ''}>
                            {m}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>

                {isTimeInPast ? (
                  <p className="text-[11px] text-rose-600 font-bold pt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    Cette heure est déjà passée aujourd'hui. Choisissez une heure future.
                  </p>
                ) : isTimeOutOfRange ? (
                  <p className="text-[10px] text-rose-600 font-medium pt-1">
                    Entre {openingTime} et {closingTime}.
                  </p>
                ) : (
                  <p className="text-[10px] text-slate-400 pt-1">
                    Plage autorisée : {openingTime} à {closingTime}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
