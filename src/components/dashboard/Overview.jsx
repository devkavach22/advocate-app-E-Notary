function StatCard({ label, value, sub }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm px-4 py-3">
      <p className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-1">{label}</p>
      <p className="text-slate-800 font-bold text-xs leading-tight break-all">{value || '—'}</p>
      {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
    </div>
  );
}

export default function Overview({ user, email, mobile, dashboard }) {
  const stats = dashboard?.stats;
  const layer = user?.layer || user?.designation || user?.role || '';
  const name = user?.fullName || user?.name || 'Advocate';
  const initials = name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    // <div className="space-y-4 w-full">
    //   {/* Hero profile card */}
    //   <div className="relative rounded-2xl overflow-hidden shadow-md">
    //     <div className="h-20 sm:h-24 bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800" />
    //     <div className="h-1 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400" />
    //     <div className="bg-white px-4 sm:px-6 pb-5">
    //       <div className="flex items-end gap-3 -mt-7 mb-4">
    //         <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-slate-700 to-slate-900 border-4 border-white shadow-lg flex items-center justify-center text-white text-lg sm:text-xl font-bold shrink-0">
    //           {initials}
    //         </div>
    //         <div className="pb-1 min-w-0 flex-1">
    //           <h2 className="text-slate-800 text-base sm:text-lg font-bold leading-tight truncate">{name}</h2>
    //           {layer && (
    //             <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
    //               <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
    //               {layer}
    //             </span>
    //           )}
    //         </div>
    //         <div className="pb-1 shrink-0">
    //           <span className="flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded-full">
    //             <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
    //             Active
    //           </span>
    //         </div>
    //       </div>
    //       <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
    //         <StatCard label="Email" value={email} />
    //         <StatCard label="Mobile" value={mobile ? '+91 ' + mobile : null} />
    //         <StatCard label="Bar Council" value={user?.barCouncilNumber} />
    //         <StatCard label="Enrolled" value={user?.yearOfEnrollment} sub={user?.barCouncilState} />
    //       </div>
    //     </div>
    //   </div>

    //   {/* Dashboard stats */}
    //   {stats && (
    //     <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 sm:gap-3">
    //       {[
    //         { label: 'Templates', value: stats.totalTemplates, cls: 'text-slate-800' },
    //         { label: 'Users', value: stats.totalUsers, cls: 'text-slate-800' },
    //         { label: 'Pending', value: stats.totalPending, cls: 'text-amber-500' },
    //         { label: 'Accepted', value: stats.totalAccepted, cls: 'text-emerald-600' },
    //         { label: 'Rejected', value: stats.totalRejected, cls: 'text-red-500' },
    //       ].map(({ label, value, cls }) => (
    //         <div key={label} className="bg-white rounded-2xl border border-slate-100 shadow-sm px-3 sm:px-5 py-3 sm:py-4">
    //           <p className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-1">{label}</p>
    //           <p className={`text-xl sm:text-2xl font-bold ${cls}`}>{value ?? '—'}</p>
    //         </div>
    //       ))}
    //     </div>
    //   )}

    //   {/* Details */}
    //   <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
    //     {/* Location */}
    //     <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 sm:p-5">
    //       <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3 flex items-center gap-1.5">
    //         <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    //           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    //           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    //         </svg>
    //         Location
    //       </p>
    //       <p className="text-slate-700 font-semibold text-sm">{[user?.city, user?.state].filter(Boolean).join(', ') || '—'}</p>
    //       {user?.address && <p className="text-slate-400 text-xs mt-1">{user.address}</p>}
    //       {user?.officeAddress && <p className="text-slate-400 text-xs mt-1">Office: {user.officeAddress}</p>}
    //     </div>

    //     {/* Practice areas */}
    //     <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 sm:p-5">
    //       <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3 flex items-center gap-1.5">
    //         <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    //           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
    //         </svg>
    //         Practice Areas
    //       </p>
    //       {(user?.categories?.length > 0 || user?.practiceAreas) ? (
    //         <div className="flex flex-wrap gap-1.5">
    //           {user?.practiceAreas && (
    //             <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-1 rounded-lg font-medium">
    //               {user.practiceAreas}
    //             </span>
    //           )}
    //           {(Array.isArray(user?.categories) ? user.categories : []).map((a) => (
    //             <span key={a} className="text-xs bg-slate-50 text-slate-600 border border-slate-200 px-2.5 py-1 rounded-lg font-medium">
    //               {a}
    //             </span>
    //           ))}
    //         </div>
    //       ) : <p className="text-slate-400 text-sm">—</p>}
    //     </div>

    //     {/* Availability */}
    //     {user?.availableDays?.length > 0 && (
    //       <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 sm:p-5 sm:col-span-2">
    //         <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3 flex items-center gap-1.5">
    //           <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    //             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    //           </svg>
    //           Availability
    //         </p>
    //         <div className="flex flex-wrap items-center gap-2">
    //           {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => {
    //             const full = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' }[d];
    //             const on = user.availableDays.includes(full);
    //             return (
    //               <span key={d} className={`text-xs px-2.5 sm:px-3 py-1.5 rounded-lg font-semibold border transition
    //                 ${on ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-300 border-slate-200'}`}>
    //                 {d}
    //               </span>
    //             );
    //           })}
    //           {user.availableFrom && user.availableTo && (
    //             <span className="text-xs text-slate-500 font-medium bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
    //               {user.availableFrom} – {user.availableTo}
    //             </span>
    //           )}
    //         </div>
    //       </div>
    //     )}
    //   </div>
    // </div>

    <div className="space-y-4 w-full">
  {/* Hero profile card */}
  <div className="relative rounded-2xl overflow-hidden shadow-md">
    
    {/* Gradient header with profile info */}
    <div className="h-20 sm:h-24 bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 flex items-end px-4 sm:px-6 pb-3">
      <div className="flex items-end gap-3 w-full">
        
        {/* Avatar */}
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-slate-700 to-slate-900 border-4 border-white shadow-lg flex items-center justify-center text-white text-lg sm:text-xl font-bold shrink-0">
          {initials}
        </div>

        {/* Name + Layer */}
        <div className="min-w-0 flex-1">
          <h2 className="text-white text-base sm:text-lg font-bold leading-tight truncate">
            {name}
          </h2>
          {layer && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 bg-white/10 border border-white/20 px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
              {layer}
            </span>
          )}
        </div>

        {/* Active badge */}
        <div className="shrink-0">
          <span className="flex items-center gap-1 text-xs font-medium text-emerald-300 bg-white/10 border border-white/20 px-2 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
            Active
          </span>
        </div>
      </div>
    </div>

    {/* Divider */}
    <div className="h-1 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400" />

    {/* White content */}
    <div className="bg-white px-4 sm:px-6 pb-5 pt-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        <StatCard label="Email" value={email} />
        <StatCard label="Mobile" value={mobile ? '+91 ' + mobile : null} />
        <StatCard label="Bar Council" value={user?.barCouncilNumber} />
        <StatCard
          label="Enrolled"
          value={user?.yearOfEnrollment}
          sub={user?.barCouncilState}
        />
      </div>
    </div>
  </div>

  {/* Dashboard stats */}
  {stats && (
    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 sm:gap-3">
      {[
        { label: 'Templates', value: stats.totalTemplates, cls: 'text-slate-800' },
        { label: 'Users', value: stats.totalUsers, cls: 'text-slate-800' },
        { label: 'Pending', value: stats.totalPending, cls: 'text-amber-500' },
        { label: 'Accepted', value: stats.totalAccepted, cls: 'text-emerald-600' },
        { label: 'Rejected', value: stats.totalRejected, cls: 'text-red-500' },
      ].map(({ label, value, cls }) => (
        <div
          key={label}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm px-3 sm:px-5 py-3 sm:py-4"
        >
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-1">
            {label}
          </p>
          <p className={`text-xl sm:text-2xl font-bold ${cls}`}>
            {value ?? '—'}
          </p>
        </div>
      ))}
    </div>
  )}

  {/* Details */}
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
    
    {/* Location */}
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 sm:p-5">
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3 flex items-center gap-1.5">
        <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        Location
      </p>
      <p className="text-slate-700 font-semibold text-sm">
        {[user?.city, user?.state].filter(Boolean).join(', ') || '—'}
      </p>
      {user?.address && (
        <p className="text-slate-400 text-xs mt-1">{user.address}</p>
      )}
      {user?.officeAddress && (
        <p className="text-slate-400 text-xs mt-1">
          Office: {user.officeAddress}
        </p>
      )}
    </div>

    {/* Practice areas */}
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 sm:p-5">
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3 flex items-center gap-1.5">
        <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
        </svg>
        Practice Areas
      </p>

      {(user?.categories?.length > 0 || user?.practiceAreas) ? (
        <div className="flex flex-wrap gap-1.5">
          {user?.practiceAreas && (
            <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-1 rounded-lg font-medium">
              {user.practiceAreas}
            </span>
          )}
          {(Array.isArray(user?.categories) ? user.categories : []).map((a) => (
            <span
              key={a}
              className="text-xs bg-slate-50 text-slate-600 border border-slate-200 px-2.5 py-1 rounded-lg font-medium"
            >
              {a}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-slate-400 text-sm">—</p>
      )}
    </div>

    {/* Availability */}
    {user?.availableDays?.length > 0 && (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 sm:p-5 sm:col-span-2">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3 flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Availability
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d) => {
            const full = {
              Mon: 'Monday',
              Tue: 'Tuesday',
              Wed: 'Wednesday',
              Thu: 'Thursday',
              Fri: 'Friday',
              Sat: 'Saturday',
              Sun: 'Sunday',
            }[d];

            const on = user.availableDays.includes(full);

            return (
              <span
                key={d}
                className={`text-xs px-2.5 sm:px-3 py-1.5 rounded-lg font-semibold border transition
                ${on ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-300 border-slate-200'}`}
              >
                {d}
              </span>
            );
          })}

          {user.availableFrom && user.availableTo && (
            <span className="text-xs text-slate-500 font-medium bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
              {user.availableFrom} – {user.availableTo}
            </span>
          )}
        </div>
      </div>
    )}
  </div>
</div>
  );
}
