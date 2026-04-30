import { useState, useMemo } from 'react';

// ── Constants ─────────────────────────────────────────────
const DAYS_FULL  = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const DAYS_SHORT = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MONTHS     = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const MOCK_SETTINGS = {
  availableDays: ['Monday','Wednesday','Friday'],
  availableFrom: '09:00',
  availableTo:   '17:00',
  slotDuration:  30,       // minutes per slot
  perDocumentFee: '1200',
  upiId: 'advocate@upi',
};

// Mock scheduled meetings (replace with real API data)
const MOCK_MEETINGS = [
  { id: 'm1', date: getRelativeDate(1), time: '10:00', duration: 30, userName: 'Hemanshi Ladola',  caseTitle: 'Criminal Bail Application', status: 'scheduled' },
  { id: 'm2', date: getRelativeDate(1), time: '14:30', duration: 45, userName: 'Rahul Sharma',     caseTitle: 'Property Sale Agreement',   status: 'scheduled' },
  { id: 'm3', date: getRelativeDate(3), time: '11:00', duration: 30, userName: 'Priya Mehta',      caseTitle: 'Mutual Divorce Agreement',  status: 'scheduled' },
  { id: 'm4', date: getRelativeDate(7), time: '09:30', duration: 60, userName: 'Amit Patel',       caseTitle: 'Property Dispute',          status: 'scheduled' },
  { id: 'm5', date: getRelativeDate(-2), time: '10:00', duration: 30, userName: 'Sunita Verma',    caseTitle: 'Bail Application',          status: 'completed' },
];

// Mock blocked dates
const MOCK_BLOCKED = [
  getRelativeDate(5),
  getRelativeDate(6),
];

function getRelativeDate(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().split('T')[0];
}

function fmt12(time24) {
  if (!time24) return '';
  const [h, m] = time24.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${String(m).padStart(2,'0')} ${ampm}`;
}

function addMinutes(time24, mins) {
  const [h, m] = time24.split(':').map(Number);
  const total = h * 60 + m + mins;
  return `${String(Math.floor(total / 60)).padStart(2,'0')}:${String(total % 60).padStart(2,'0')}`;
}

// ── Mini Calendar ─────────────────────────────────────────
function MiniCalendar({ year, month, selectedDate, meetings, blockedDates, availableDays, onSelectDate, onMonthChange }) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date().toISOString().split('T')[0];

  const meetingDates = useMemo(() => {
    const map = {};
    meetings.forEach((m) => {
      if (!map[m.date]) map[m.date] = 0;
      map[m.date]++;
    });
    return map;
  }, [meetings]);

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      {/* Month nav */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <button onClick={() => onMonthChange(-1)}
          className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 transition">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <span className="text-sm font-bold text-slate-800">{MONTHS[month]} {year}</span>
        <button onClick={() => onMonthChange(1)}
          className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 transition">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 px-3 pt-3">
        {DAYS_SHORT.map((d) => (
          <div key={d} className="text-center text-xs font-semibold text-slate-400 pb-2">{d}</div>
        ))}
      </div>

      {/* Date cells */}
      <div className="grid grid-cols-7 px-3 pb-4 gap-y-1">
        {cells.map((day, idx) => {
          if (!day) return <div key={`e-${idx}`} className="h-9" />;
          const dateStr = `${year}-${String(month + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
          const dayName = DAYS_FULL[new Date(year, month, day).getDay()];
          const isAvailable = availableDays.includes(dayName);
          const isBlocked   = blockedDates.includes(dateStr);
          const isToday     = dateStr === today;
          const isSelected  = dateStr === selectedDate;
          const isPast      = dateStr < today;
          const meetCount   = meetingDates[dateStr] || 0;

          let cellCls = 'relative flex flex-col items-center justify-center h-9 w-full rounded-xl text-xs font-semibold transition cursor-pointer select-none ';
          if (isSelected)       cellCls += 'bg-slate-800 text-white shadow-md';
          else if (isBlocked)   cellCls += 'bg-red-50 text-red-400 border border-red-200';
          else if (isToday)     cellCls += 'bg-amber-400 text-slate-900 shadow-sm';
          else if (isPast)      cellCls += 'text-slate-300 cursor-default';
          else if (isAvailable) cellCls += 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200';
          else                  cellCls += 'text-slate-400 hover:bg-slate-50';

          return (
            <div key={dateStr} className={cellCls}
              onClick={() => !isPast && onSelectDate(dateStr)}>
              {day}
              {meetCount > 0 && (
                <span className={`absolute bottom-0.5 w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-amber-400' : 'bg-blue-500'}`} />
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 px-5 pb-4 pt-1 border-t border-slate-100">
        {[
          { color: 'bg-emerald-100 border border-emerald-200', label: 'Available' },
          { color: 'bg-amber-400',                             label: 'Today' },
          { color: 'bg-blue-500 rounded-full w-2 h-2',         label: 'Has meetings' },
          { color: 'bg-red-50 border border-red-200',          label: 'Blocked' },
        ].map((l) => (
          <div key={l.label} className="flex items-center gap-1.5">
            <span className={`w-3 h-3 rounded-sm shrink-0 ${l.color}`} />
            <span className="text-xs text-slate-400">{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Day Detail Panel ──────────────────────────────────────
function DayDetail({ dateStr, meetings, blockedDates, settings, onToggleBlock }) {
  if (!dateStr) return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm flex items-center justify-center h-64">
      <div className="text-center">
        <p className="text-3xl mb-2">📅</p>
        <p className="text-slate-500 text-sm font-medium">Select a date to view details</p>
        <p className="text-slate-400 text-xs mt-1">Click any date on the calendar</p>
      </div>
    </div>
  );

  const date     = new Date(dateStr + 'T00:00:00');
  const dayName  = DAYS_FULL[date.getDay()];
  const today    = new Date().toISOString().split('T')[0];
  const isPast   = dateStr < today;
  const isBlocked = blockedDates.includes(dateStr);
  const isAvailable = settings.availableDays.includes(dayName);
  const dayMeetings = meetings.filter((m) => m.date === dateStr);

  // Build time slots
  const slots = [];
  if (isAvailable && settings.availableFrom && settings.availableTo) {
    let cur = settings.availableFrom;
    while (cur < settings.availableTo) {
      const end = addMinutes(cur, settings.slotDuration);
      if (end > settings.availableTo) break;
      const meeting = dayMeetings.find((m) => m.time === cur);
      slots.push({ time: cur, end, meeting });
      cur = end;
    }
  }

  const displayDate = date.toLocaleDateString('en-IN', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-slate-800">{displayDate}</p>
          <div className="flex items-center gap-2 mt-1">
            {isBlocked && <span className="text-xs bg-red-50 text-red-600 border border-red-200 px-2 py-0.5 rounded-lg">Blocked</span>}
            {!isBlocked && isAvailable && <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-lg">Available</span>}
            {!isBlocked && !isAvailable && <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-lg">Day off</span>}
            {dayMeetings.length > 0 && (
              <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-lg">
                {dayMeetings.length} meeting{dayMeetings.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>
        {!isPast && (
          <button onClick={() => onToggleBlock(dateStr)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-xl border transition active:scale-95
              ${isBlocked
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                : 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100'}`}>
            {isBlocked ? '✓ Unblock' : '✕ Block Day'}
          </button>
        )}
      </div>

      {/* Slots */}
      <div className="px-5 py-4 space-y-2 max-h-80 overflow-y-auto">
        {isBlocked && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            <span className="text-xl">🚫</span>
            <p className="text-sm text-red-600 font-medium">This day is blocked — no meetings can be scheduled.</p>
          </div>
        )}

        {!isBlocked && !isAvailable && (
          <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
            <span className="text-xl">😴</span>
            <p className="text-sm text-slate-500">Not a working day based on your availability settings.</p>
          </div>
        )}

        {!isBlocked && isAvailable && slots.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-6">No slots configured. Check your working hours.</p>
        )}

        {!isBlocked && isAvailable && slots.map((slot) => (
          <div key={slot.time}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 border transition
              ${slot.meeting
                ? slot.meeting.status === 'completed'
                  ? 'bg-slate-50 border-slate-200'
                  : 'bg-blue-50 border-blue-200'
                : 'bg-white border-slate-100 hover:border-slate-200'}`}>
            {/* Time */}
            <div className="w-20 shrink-0">
              <p className="text-xs font-bold text-slate-700">{fmt12(slot.time)}</p>
              <p className="text-xs text-slate-400">{fmt12(slot.end)}</p>
            </div>

            {/* Divider */}
            <div className={`w-0.5 h-8 rounded-full shrink-0 ${slot.meeting ? 'bg-blue-300' : 'bg-slate-200'}`} />

            {/* Content */}
            {slot.meeting ? (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-800 truncate">{slot.meeting.userName}</p>
                <p className="text-xs text-slate-500 truncate">{slot.meeting.caseTitle}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-xs px-1.5 py-0.5 rounded-md font-medium
                    ${slot.meeting.status === 'completed'
                      ? 'bg-slate-100 text-slate-500'
                      : 'bg-blue-100 text-blue-700'}`}>
                    {slot.meeting.status}
                  </span>
                  <span className="text-xs text-slate-400">{slot.meeting.duration} min</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 flex-1">Free slot</p>
            )}

            {/* Status dot */}
            <div className={`w-2 h-2 rounded-full shrink-0
              ${slot.meeting
                ? slot.meeting.status === 'completed' ? 'bg-slate-400' : 'bg-blue-500'
                : 'bg-emerald-400'}`} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Week View ─────────────────────────────────────────────
function WeekView({ weekStart, meetings, blockedDates, settings, onSelectDate }) {
  const today = new Date().toISOString().split('T')[0];

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d.toISOString().split('T')[0];
  });

  // Build hour rows from availableFrom to availableTo
  const hours = [];
  if (settings.availableFrom && settings.availableTo) {
    const [sh] = settings.availableFrom.split(':').map(Number);
    const [eh] = settings.availableTo.split(':').map(Number);
    for (let h = sh; h <= eh; h++) hours.push(h);
  } else {
    for (let h = 8; h <= 18; h++) hours.push(h);
  }

  const getMeetingAt = (dateStr, hour) =>
    meetings.find((m) => {
      if (m.date !== dateStr) return false;
      const [mh] = m.time.split(':').map(Number);
      return mh === hour;
    });

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <div style={{ minWidth: 600 }}>
          {/* Header row */}
          <div className="grid border-b border-slate-100" style={{ gridTemplateColumns: '56px repeat(7, 1fr)' }}>
            <div className="py-3" />
            {days.map((dateStr) => {
              const d = new Date(dateStr + 'T00:00:00');
              const isToday = dateStr === today;
              const dayName = DAYS_FULL[d.getDay()];
              const isAvail = settings.availableDays.includes(dayName);
              const isBlocked = blockedDates.includes(dateStr);
              return (
                <div key={dateStr}
                  className={`py-3 px-1 text-center border-l border-slate-100 cursor-pointer transition
                    ${isToday ? 'bg-amber-50' : ''}`}
                  onClick={() => onSelectDate(dateStr)}>
                  <p className="text-xs text-slate-400">{DAYS_SHORT[d.getDay()]}</p>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center mx-auto mt-0.5 text-xs font-bold
                    ${isToday ? 'bg-amber-400 text-slate-900' : 'text-slate-700'}`}>
                    {d.getDate()}
                  </div>
                  {isBlocked && <div className="w-1.5 h-1.5 rounded-full bg-red-400 mx-auto mt-1" />}
                  {!isBlocked && !isAvail && <div className="w-1.5 h-1.5 rounded-full bg-slate-200 mx-auto mt-1" />}
                  {!isBlocked && isAvail && <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mx-auto mt-1" />}
                </div>
              );
            })}
          </div>

          {/* Hour rows */}
          <div className="max-h-72 overflow-y-auto">
            {hours.map((hour) => (
              <div key={hour} className="grid border-b border-slate-50 hover:bg-slate-50/50 transition"
                style={{ gridTemplateColumns: '56px repeat(7, 1fr)', minHeight: 44 }}>
                <div className="flex items-start justify-end pr-3 pt-2">
                  <span className="text-xs text-slate-300 font-mono">{String(hour).padStart(2,'0')}:00</span>
                </div>
                {days.map((dateStr) => {
                  const dayName = DAYS_FULL[new Date(dateStr + 'T00:00:00').getDay()];
                  const isAvail = settings.availableDays.includes(dayName);
                  const isBlocked = blockedDates.includes(dateStr);
                  const meeting = getMeetingAt(dateStr, hour);
                  return (
                    <div key={dateStr}
                      className={`border-l border-slate-100 px-1 py-1 min-h-[44px]
                        ${!isAvail || isBlocked ? 'bg-slate-50/60' : ''}`}>
                      {meeting && (
                        <div className={`rounded-lg px-2 py-1.5 text-xs h-full
                          ${meeting.status === 'completed'
                            ? 'bg-slate-100 text-slate-500'
                            : 'bg-blue-100 text-blue-800 border border-blue-200'}`}>
                          <p className="font-semibold truncate leading-tight">{meeting.userName.split(' ')[0]}</p>
                          <p className="opacity-70 truncate leading-tight">{fmt12(meeting.time)}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Settings Panel ────────────────────────────────────────
function SettingsPanel({ settings, onSave }) {
  const [form, setForm]     = useState(settings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);

  const set = (k, v) => { setForm((p) => ({ ...p, [k]: v })); setSaved(false); };

  const toggleDay = (day) => {
    const days = form.availableDays.includes(day)
      ? form.availableDays.filter((d) => d !== day)
      : [...form.availableDays, day];
    set('availableDays', days);
  };

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => { setSaving(false); setSaved(true); onSave(form); }, 700);
  };

  return (
    <div className="space-y-4">
      {/* Available days */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <p className="text-sm font-bold text-slate-800 mb-1">Available Days</p>
        <p className="text-xs text-slate-400 mb-4">Days you accept consultation bookings</p>
        <div className="flex flex-wrap gap-2">
          {DAYS_FULL.map((day) => (
            <button key={day} type="button" onClick={() => toggleDay(day)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition active:scale-95
                ${form.availableDays.includes(day)
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white text-slate-500 border-slate-200 hover:border-slate-400'}`}>
              {day.slice(0, 3)}
            </button>
          ))}
        </div>
      </div>

      {/* Working hours + slot duration */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <p className="text-sm font-bold text-slate-800 mb-4">Working Hours</p>
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">From</label>
            <input type="time" value={form.availableFrom} onChange={(e) => set('availableFrom', e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">To</label>
            <input type="time" value={form.availableTo} onChange={(e) => set('availableTo', e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-200" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Slot Duration</label>
          <div className="flex gap-2 flex-wrap">
            {[15, 30, 45, 60].map((d) => (
              <button key={d} type="button" onClick={() => set('slotDuration', d)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition active:scale-95
                  ${form.slotDuration === d
                    ? 'bg-slate-800 text-white border-slate-800'
                    : 'bg-white text-slate-500 border-slate-200 hover:border-slate-400'}`}>
                {d} min
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Fee & UPI */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <p className="text-sm font-bold text-slate-800 mb-4">Fee & Payment</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Per Document Fee (₹)</label>
            <input type="number" value={form.perDocumentFee} min="0" placeholder="1200"
              onChange={(e) => set('perDocumentFee', e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">UPI ID</label>
            <input type="text" value={form.upiId} placeholder="name@upi"
              onChange={(e) => set('upiId', e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-200" />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={handleSave} disabled={saving}
          className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold rounded-xl
            transition active:scale-95 disabled:opacity-60 flex items-center gap-2">
          {saving && (
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
          )}
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
        {saved && <span className="text-xs text-emerald-600 font-medium">✓ Saved</span>}
      </div>
    </div>
  );
}

// ── Main Availability Component ───────────────────────────
export default function Availability() {
  const today = new Date();
  const [view,         setView]         = useState('month');   // 'month' | 'week' | 'settings'
  const [calYear,      setCalYear]      = useState(today.getFullYear());
  const [calMonth,     setCalMonth]     = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(today.toISOString().split('T')[0]);
  const [meetings,     setMeetings]     = useState(MOCK_MEETINGS);
  const [blockedDates, setBlockedDates] = useState(MOCK_BLOCKED);
  const [settings,     setSettings]     = useState(MOCK_SETTINGS);

  const handleMonthChange = (dir) => {
    const next = calMonth + dir;
    if (next < 0)  { setCalYear((y) => y - 1); setCalMonth(11); }
    else if (next > 11) { setCalYear((y) => y + 1); setCalMonth(0); }
    else setCalMonth(next);
  };

  const handleToggleBlock = (dateStr) => {
    setBlockedDates((prev) =>
      prev.includes(dateStr) ? prev.filter((d) => d !== dateStr) : [...prev, dateStr]
    );
  };

  // Week start (Monday of selected date's week)
  const weekStart = useMemo(() => {
    const d = new Date(selectedDate + 'T00:00:00');
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    return d.toISOString().split('T')[0];
  }, [selectedDate]);

  // Upcoming meetings summary
  const todayStr = today.toISOString().split('T')[0];
  const upcomingMeetings = meetings
    .filter((m) => m.date >= todayStr && m.status !== 'completed')
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    .slice(0, 4);

  const TABS = [
    { key: 'month',    label: 'Month',    icon: '📅' },
    { key: 'week',     label: 'Week',     icon: '📆' },
    { key: 'settings', label: 'Settings', icon: '⚙️' },
  ];

  return (
    <div className="w-full space-y-4">

      {/* Header + tabs */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-slate-800 font-bold text-base">Availability & Schedule</h2>
          <p className="text-slate-400 text-xs mt-0.5">Manage your calendar, block dates, and view meetings</p>
        </div>
        <div className="flex gap-1 bg-white border border-slate-200 rounded-xl p-1 shadow-sm">
          {TABS.map((t) => (
            <button key={t.key} onClick={() => setView(t.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition
                ${view === t.key
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'}`}>
              <span className="mr-1">{t.icon}</span>{t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Upcoming meetings strip */}
      {upcomingMeetings.length > 0 && view !== 'settings' && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm px-5 py-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Upcoming Meetings</p>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {upcomingMeetings.map((m) => {
              const d = new Date(m.date + 'T00:00:00');
              const isToday = m.date === todayStr;
              return (
                <div key={m.id}
                  className="shrink-0 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 min-w-[160px] cursor-pointer hover:border-blue-300 transition"
                  onClick={() => { setSelectedDate(m.date); setView('month'); }}>
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded-md
                      ${isToday ? 'bg-amber-400 text-slate-900' : 'bg-blue-100 text-blue-700'}`}>
                      {isToday ? 'Today' : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                    </span>
                    <span className="text-xs text-blue-600">{fmt12(m.time)}</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 truncate">{m.userName}</p>
                  <p className="text-xs text-slate-500 truncate">{m.caseTitle}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Month view */}
      {view === 'month' && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4">
          <MiniCalendar
            year={calYear}
            month={calMonth}
            selectedDate={selectedDate}
            meetings={meetings}
            blockedDates={blockedDates}
            availableDays={settings.availableDays}
            onSelectDate={setSelectedDate}
            onMonthChange={handleMonthChange}
          />
          <DayDetail
            dateStr={selectedDate}
            meetings={meetings}
            blockedDates={blockedDates}
            settings={settings}
            onToggleBlock={handleToggleBlock}
          />
        </div>
      )}

      {/* Week view */}
      {view === 'week' && (
        <div className="space-y-4">
          {/* Week nav */}
          <div className="flex items-center gap-3">
            <button onClick={() => {
                const d = new Date(weekStart + 'T00:00:00');
                d.setDate(d.getDate() - 7);
                setSelectedDate(d.toISOString().split('T')[0]);
              }}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-500 hover:bg-white border border-slate-200 transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <span className="text-sm font-semibold text-slate-700">
              Week of {new Date(weekStart + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </span>
            <button onClick={() => {
                const d = new Date(weekStart + 'T00:00:00');
                d.setDate(d.getDate() + 7);
                setSelectedDate(d.toISOString().split('T')[0]);
              }}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-500 hover:bg-white border border-slate-200 transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
            <button onClick={() => setSelectedDate(todayStr)}
              className="ml-auto text-xs font-semibold px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:border-slate-400 transition">
              Today
            </button>
          </div>
          <WeekView
            weekStart={weekStart}
            meetings={meetings}
            blockedDates={blockedDates}
            settings={settings}
            onSelectDate={(d) => { setSelectedDate(d); setView('month'); }}
          />
        </div>
      )}

      {/* Settings view */}
      {view === 'settings' && (
        <SettingsPanel settings={settings} onSave={setSettings} />
      )}
    </div>
  );
}
