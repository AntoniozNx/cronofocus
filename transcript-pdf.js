'use strict';

/**
 * Multi-Period Study Transcript PDF, Print-HD & CSV/JSON Exporter (Study OS Edition)
 * Supports: Azi (1 zi), 7 zile, 1 lună, 3 luni, 6 luni, 1 an, Tot istoricul, și Personalizat.
 * Individual per-user tags, session titles/notes, focus quality ratings (1-5★), zero trees.
 */
(function () {
  const RO_DAYS = ['Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă'];
  const RO_MONTHS = [
    'Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie',
    'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie'
  ];
  const RO_MONTHS_SHORT = ['Ian', 'Feb', 'Mar', 'Apr', 'Mai', 'Iun', 'Iul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function pad2(n) { return String(n).padStart(2, '0'); }
  function toKey(d) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
  function parseKey(key) {
    const [y, m, d] = String(key).split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  }
  function formatLongDate(key) {
    const d = parseKey(key);
    return `${RO_DAYS[d.getDay()]}, ${d.getDate()} ${RO_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  }
  function formatShortDate(key) {
    const d = parseKey(key);
    return `${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear()}`;
  }
  function formatHuman(totalSeconds) {
    const s = Math.max(0, Math.round(totalSeconds || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return `${h}h ${pad2(m)}m`;
    if (m > 0) return sec > 0 ? `${m}m ${pad2(sec)}s` : `${m}m`;
    return `${sec}s`;
  }
  function formatClock(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '--:--';
    return d.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit', hour12: false });
  }
  function esc(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getPeriodRange(period, customStart, customEnd, allSessions) {
    const now = new Date();
    const endKey = toKey(now);
    let start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let label = formatLongDate(endKey);
    let slug = `${endKey} - ${RO_DAYS[now.getDay()]}`;

    if (period === '7d') {
      start.setDate(start.getDate() - 6);
      label = 'Ultimele 7 zile';
      slug = `Transcript_7_Zile_${endKey}`;
    } else if (period === '1m') {
      start.setMonth(start.getMonth() - 1);
      start.setDate(start.getDate() + 1);
      label = 'Ultima lună (30 zile)';
      slug = `Transcript_1_Luna_${endKey}`;
    } else if (period === '3m') {
      start.setMonth(start.getMonth() - 3);
      start.setDate(start.getDate() + 1);
      label = 'Ultimele 3 luni';
      slug = `Transcript_3_Luni_${endKey}`;
    } else if (period === '6m') {
      start.setMonth(start.getMonth() - 6);
      start.setDate(start.getDate() + 1);
      label = 'Ultimele 6 luni';
      slug = `Transcript_6_Luni_${endKey}`;
    } else if (period === '1y') {
      start.setFullYear(start.getFullYear() - 1);
      start.setDate(start.getDate() + 1);
      label = 'Ultimul an (12 luni)';
      slug = `Transcript_1_An_${endKey}`;
    } else if (period === 'all') {
      const dates = allSessions.map((s) => s.date).filter(Boolean).sort();
      start = dates.length ? parseKey(dates[0]) : start;
      label = 'Tot istoricul contului';
      slug = `Transcript_Complet_${endKey}`;
    } else if (period === 'custom') {
      const sKey = customStart || endKey;
      const eKey = customEnd || endKey;
      return {
        startKey: sKey <= eKey ? sKey : eKey,
        endKey: sKey <= eKey ? eKey : sKey,
        label: sKey === eKey ? formatLongDate(sKey) : `${formatShortDate(sKey)} – ${formatShortDate(eKey)}`,
        slug: sKey === eKey ? `${sKey} - ${RO_DAYS[parseKey(sKey).getDay()]}` : `Transcript_${sKey}_${eKey}`
      };
    }

    return { startKey: toKey(start), endKey, label, slug };
  }

  function buildActivityChartSvg(sessions, startKey, endKey, isSingleDay) {
    const width = 680;
    const height = 165;
    const padL = 18, padR = 18, padT = 26, padB = 34;
    const chartW = width - padL - padR;
    const chartH = height - padT - padB;

    let buckets = [];
    if (isSingleDay) {
      buckets = sessions.map((s, i) => ({
        label: `#${i + 1}`,
        sub: formatClock(s.startTime),
        val: s.studySeconds || 0
      }));
    } else {
      const startDt = parseKey(startKey);
      const endDt = parseKey(endKey);
      const spanDays = Math.max(1, Math.round((endDt - startDt) / 86400000) + 1);

      if (spanDays <= 35) {
        const byDay = {};
        sessions.forEach((s) => { byDay[s.date] = (byDay[s.date] || 0) + (s.studySeconds || 0); });
        const keys = spanDays <= 15
          ? Array.from({ length: spanDays }, (_, i) => {
              const d = new Date(startDt); d.setDate(d.getDate() + i); return toKey(d);
            })
          : Object.keys(byDay).sort();
        buckets = keys.map((k) => {
          const d = parseKey(k);
          return { label: `${d.getDate()} ${RO_MONTHS_SHORT[d.getMonth()]}`, sub: '', val: byDay[k] || 0 };
        });
      } else {
        const byMonth = {};
        const cur = new Date(startDt.getFullYear(), startDt.getMonth(), 1);
        const endM = new Date(endDt.getFullYear(), endDt.getMonth(), 1);
        while (cur <= endM) {
          const mk = `${cur.getFullYear()}-${pad2(cur.getMonth() + 1)}`;
          byMonth[mk] = 0;
          cur.setMonth(cur.getMonth() + 1);
        }
        sessions.forEach((s) => {
          const mk = String(s.date || '').slice(0, 7);
          if (mk) byMonth[mk] = (byMonth[mk] || 0) + (s.studySeconds || 0);
        });
        buckets = Object.keys(byMonth).sort().map((mk) => {
          const [y, m] = mk.split('-').map(Number);
          return { label: RO_MONTHS_SHORT[(m || 1) - 1], sub: String(y).slice(2), val: byMonth[mk] };
        });
      }
    }

    if (!buckets.length) return '';
    const maxVal = Math.max(...buckets.map((b) => b.val), 1);
    const count = buckets.length;
    const gap = Math.max(4, Math.min(18, Math.floor(chartW / (count * 3.8))));
    const barW = Math.max(10, Math.min(48, Math.floor((chartW - gap * (count - 1)) / count)));
    const totalW = count * barW + (count - 1) * gap;
    const startX = padL + Math.max(0, (chartW - totalW) / 2);

    const grid = [0.25, 0.5, 0.75, 1].map((r) => {
      const y = padT + chartH * (1 - r);
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-dasharray="3 3" stroke-width="1"/>`;
    }).join('');

    const bars = buckets.map((b, i) => {
      const h = b.val > 0 ? Math.max(5, (b.val / maxVal) * chartH) : 2;
      const x = startX + i * (barW + gap);
      const y = padT + (chartH - h);
      const showVal = count <= 14 && b.val > 0;
      const showLbl = count <= 18 || i % 2 === 0;
      return `
        <g>
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${h.toFixed(1)}" rx="5" fill="${b.val > 0 ? 'url(#trBar)' : '#e2e8f0'}"/>
          ${showVal ? `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="600" fill="#334155">${esc(formatHuman(b.val))}</text>` : ''}
          ${showLbl ? `<text x="${(x + barW / 2).toFixed(1)}" y="${(padT + chartH + 14).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1e293b">${esc(b.label)}</text>` : ''}
          ${b.sub && count <= 14 ? `<text x="${(x + barW / 2).toFixed(1)}" y="${(padT + chartH + 26).toFixed(1)}" text-anchor="middle" font-size="8.5" fill="#64748b">${esc(b.sub)}</text>` : ''}
        </g>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="trBar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#6366f1"/>
            <stop offset="100%" stop-color="#06b6d4"/>
          </linearGradient>
        </defs>
        ${grid}
        <line x1="${padL}" y1="${padT + chartH}" x2="${width - padR}" y2="${padT + chartH}" stroke="#cbd5e1" stroke-width="1.2"/>
        ${bars}
      </svg>
    `;
  }

  function buildTranscriptDocument({ period, customStart, customEnd, tagFilterId, includeNotes = true, allSessions, tags, userProfile }) {
    const range = getPeriodRange(period, customStart, customEnd, allSessions);
    const filtered = allSessions.filter((s) => {
      if (s.disrupted) return false;
      if (s.date < range.startKey || s.date > range.endKey) return false;
      if (tagFilterId && tagFilterId !== 'all') {
        return (s.tagId || 'none') === tagFilterId;
      }
      return true;
    }).sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));

    const isSingleDay = range.startKey === range.endKey;
    const totalStudy = filtered.reduce((a, s) => a + (s.studySeconds || 0), 0);
    const totalPause = filtered.reduce((a, s) => a + (s.pauseSeconds || 0), 0);
    const longest = filtered.reduce((m, s) => Math.max(m, s.studySeconds || 0), 0);
    const activeDays = new Set(filtered.map((s) => s.date)).size;
    const spanDays = Math.max(1, Math.round((parseKey(range.endKey) - parseKey(range.startKey)) / 86400000) + 1);
    const consistency = Math.min(100, Math.round((activeDays / spanDays) * 100));
    const avgPerActiveDay = activeDays ? Math.round(totalStudy / activeDays) : 0;

    const rated = filtered.filter((s) => s.rating > 0);
    const avgRating = rated.length
      ? (rated.reduce((a, s) => a + s.rating, 0) / rated.length).toFixed(1) + ' / 5 ★'
      : 'N/A';

    const tagMap = {};
    (tags || []).forEach((t) => { tagMap[t.id] = t; });
    const byTag = {};
    filtered.forEach((s) => {
      const tid = (s.tagId && tagMap[s.tagId]) ? s.tagId : 'none';
      byTag[tid] = (byTag[tid] || 0) + (s.studySeconds || 0);
    });

    const tagBreakdown = Object.entries(byTag)
      .sort((a, b) => b[1] - a[1])
      .map(([tid, sec]) => {
        const meta = tagMap[tid] || { name: 'Fără tag', color: '#64748b', emoji: '✦' };
        const pct = totalStudy > 0 ? Math.round((sec / totalStudy) * 100) : 0;
        return { ...meta, sec, pct };
      });

    const tagBarsHtml = tagBreakdown.length
      ? tagBreakdown.map((t) => `
          <div class="tag-row">
            <div class="tag-row-left">
              <span class="tag-dot" style="background:${esc(t.color)}"></span>
              <span class="tag-name">${esc(t.emoji || '')} ${esc(t.name)}</span>
            </div>
            <div class="tag-track"><div class="tag-fill" style="width:${Math.max(3, t.pct)}%; background:${esc(t.color)}"></div></div>
            <div class="tag-val"><strong>${esc(formatHuman(t.sec))}</strong> <span>(${t.pct}%)</span></div>
          </div>
        `).join('')
      : '<div class="muted-empty">Nicio sesiune înregistrată pe tag-uri în această perioadă.</div>';

    let tableTitle = '';
    let tableHead = '';
    let tableRows = '';

    if (isSingleDay || filtered.length <= 50) {
      tableTitle = `Jurnal individual de sesiuni (${filtered.length})`;
      tableHead = `
        <tr>
          <th style="width:7%">#</th>
          ${!isSingleDay ? '<th style="width:13%">Data</th>' : ''}
          <th style="width:15%">Interval</th>
          <th style="width:18%">Tag personal</th>
          <th style="width:${includeNotes ? '25%' : '15%'}">${includeNotes ? 'Activitate / Notițe' : 'Mod'}</th>
          <th style="width:13%">Durată</th>
          <th style="width:9%">Focus</th>
        </tr>
      `;
      tableRows = filtered.length
        ? filtered.map((s, i) => {
            const tm = tagMap[s.tagId] || { name: 'Fără tag', color: '#64748b', emoji: '✦' };
            const modeName = s.mode === 'pomodoro' ? 'Pomodoro' : s.mode === 'countdown' ? 'Deep Block' : 'Progresiv';
            const noteStr = includeNotes ? (s.title || s.note || modeName) : modeName;
            return `
              <tr>
                <td><span class="num-b">#${i + 1}</span></td>
                ${!isSingleDay ? `<td>${esc(formatShortDate(s.date))}</td>` : ''}
                <td>${esc(formatClock(s.startTime))} – ${esc(formatClock(s.endTime))}</td>
                <td><span class="t-chip" style="border-color:${esc(tm.color)}55; background:${esc(tm.color)}18;">${esc(tm.emoji)} ${esc(tm.name)}</span></td>
                <td class="muted">${esc(noteStr)}</td>
                <td><strong>${esc(formatHuman(s.studySeconds))}</strong></td>
                <td>${s.rating ? `${s.rating}★` : '—'}</td>
              </tr>
            `;
          }).join('')
        : `<tr><td colspan="7" class="muted-empty">Nicio sesiune salvată în perioada selectată.</td></tr>`;
    } else {
      const byDay = {};
      filtered.forEach((s) => {
        if (!byDay[s.date]) byDay[s.date] = { date: s.date, count: 0, study: 0, pause: 0 };
        byDay[s.date].count += 1;
        byDay[s.date].study += s.studySeconds || 0;
        byDay[s.date].pause += s.pauseSeconds || 0;
      });
      const days = Object.values(byDay).sort((a, b) => b.date.localeCompare(a.date));
      tableTitle = `Rezumat zilnic (${days.length} zile active)`;
      tableHead = `
        <tr>
          <th style="width:32%">Data</th>
          <th style="width:20%">Sesiuni</th>
          <th style="width:24%">Total studiat</th>
          <th style="width:24%">Total pauze</th>
        </tr>
      `;
      tableRows = days.map((d) => `
        <tr>
          <td><strong>${esc(formatLongDate(d.date))}</strong></td>
          <td>${d.count} ${d.count === 1 ? 'sesiune' : 'sesiuni'}</td>
          <td><strong>${esc(formatHuman(d.study))}</strong></td>
          <td class="muted">${d.pause > 0 ? esc(formatHuman(d.pause)) : '—'}</td>
        </tr>
      `).join('');
    }

    const ownerLine = userProfile && (userProfile.displayName || userProfile.email)
      ? `Cont individual: ${esc(userProfile.displayName || userProfile.email)}`
      : 'Spațiu local individual';

    const nowStamp = new Date().toLocaleString('ro-RO', {
      day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false
    });

    const html = `
      <div class="tr-doc">
        <style>
          .tr-doc { font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Arial, sans-serif; color: #0f172a; background: #ffffff; padding: 14px 16px; width: 100%; box-sizing: border-box; }
          .tr-doc * { box-sizing: border-box; }
          .tr-hero { background: linear-gradient(135deg, #0f172a 0%, #312e81 52%, #0e7490 100%); color: #fff; border-radius: 16px; padding: 22px 26px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
          .tr-tag { display: inline-block; font-size: 9.5px; font-weight: 700; letter-spacing: 1.4px; text-transform: uppercase; background: rgba(255,255,255,0.16); padding: 4px 10px; border-radius: 999px; margin-bottom: 7px; }
          .tr-hero h1 { font-size: 22px; font-weight: 800; margin: 0 0 4px; letter-spacing: -0.3px; }
          .tr-sub { font-size: 12.5px; color: #cbd5e1; margin-bottom: 3px; }
          .tr-owner { font-size: 11px; color: #94a3b8; }
          .tr-total-box { text-align: right; background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.22); border-radius: 14px; padding: 12px 18px; min-width: 165px; }
          .tr-total-lbl { font-size: 9.5px; text-transform: uppercase; letter-spacing: 1px; color: #bae6fd; font-weight: 700; margin-bottom: 4px; }
          .tr-total-val { font-size: 24px; font-weight: 800; }
          .tr-total-sub { font-size: 10px; color: #e0f2fe; margin-top: 2px; }
          .tr-kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 16px; }
          .tr-kpi { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px 13px; }
          .tr-kpi-l { font-size: 9.5px; text-transform: uppercase; letter-spacing: 0.6px; color: #64748b; font-weight: 700; margin-bottom: 4px; }
          .tr-kpi-v { font-size: 16.5px; font-weight: 800; color: #0f172a; }
          .tr-kpi-s { font-size: 9.5px; color: #64748b; margin-top: 2px; }
          .tr-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 15px 16px; margin-bottom: 14px; page-break-inside: avoid; }
          .tr-card-table { page-break-inside: auto; }
          .tr-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
          .tr-head h2 { font-size: 13px; font-weight: 700; color: #1e293b; margin: 0; }
          .tr-pill { font-size: 10px; font-weight: 700; color: #0f766e; background: #ccfbf1; padding: 3px 9px; border-radius: 999px; }
          .tag-row { display: grid; grid-template-columns: 170px 1fr 110px; align-items: center; gap: 10px; margin-bottom: 7px; font-size: 11.5px; }
          .tag-row-left { display: flex; align-items: center; gap: 7px; font-weight: 600; color: #1e293b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
          .tag-dot { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; }
          .tag-track { height: 7px; background: #e2e8f0; border-radius: 999px; overflow: hidden; }
          .tag-fill { height: 100%; border-radius: 999px; }
          .tag-val { text-align: right; color: #334155; font-size: 11px; }
          .tag-val span { color: #64748b; }
          table { width: 100%; border-collapse: collapse; font-size: 11px; }
          thead th { text-align: left; font-size: 9.5px; text-transform: uppercase; letter-spacing: 0.6px; color: #64748b; background: #f8fafc; padding: 8px 9px; border-bottom: 1.5px solid #e2e8f0; }
          tbody td { padding: 7.5px 9px; border-bottom: 1px solid #f1f5f9; color: #1e293b; vertical-align: middle; }
          tbody tr:nth-child(even) { background: #fcfdff; }
          .num-b { display: inline-block; background: #eef2ff; color: #4338ca; font-weight: 700; padding: 1.5px 7px; border-radius: 5px; font-size: 10px; }
          .t-chip { display: inline-block; padding: 2px 7px; border-radius: 999px; border: 1px solid #cbd5e1; font-size: 10px; font-weight: 600; color: #1e293b; }
          .muted { color: #64748b; }
          .muted-empty { text-align: center; padding: 18px; color: #64748b; font-style: italic; font-size: 12px; }
          .tr-footer { display: flex; justify-content: space-between; font-size: 9.5px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 9px; margin-top: 6px; }
        </style>

        <div class="tr-hero">
          <div>
            <div class="tr-tag">Transcript Oficial de Studiu · ChronoOS</div>
            <h1>${esc(range.label)}</h1>
            <div class="tr-sub">Interval: ${esc(formatShortDate(range.startKey))} – ${esc(formatShortDate(range.endKey))}</div>
            <div class="tr-owner">${ownerLine}</div>
          </div>
          <div class="tr-total-box">
            <div class="tr-total-lbl">Timp total învățat</div>
            <div class="tr-total-val">${esc(formatHuman(totalStudy))}</div>
            <div class="tr-total-sub">${filtered.length} sesiuni salvate ✦</div>
          </div>
        </div>

        <div class="tr-kpis">
          <div class="tr-kpi">
            <div class="tr-kpi-l">Zile active</div>
            <div class="tr-kpi-v">${activeDays} / ${spanDays}</div>
            <div class="tr-kpi-s">consistență ${consistency}%</div>
          </div>
          <div class="tr-kpi">
            <div class="tr-kpi-l">Medie / zi activă</div>
            <div class="tr-kpi-v">${esc(formatHuman(avgPerActiveDay))}</div>
            <div class="tr-kpi-s">record: ${esc(formatHuman(longest))}</div>
          </div>
          <div class="tr-kpi">
            <div class="tr-kpi-l">Calitate Focus</div>
            <div class="tr-kpi-v">${esc(avgRating)}</div>
            <div class="tr-kpi-s">evaluare medie</div>
          </div>
          <div class="tr-kpi">
            <div class="tr-kpi-l">Total pauze</div>
            <div class="tr-kpi-v">${esc(formatHuman(totalPause))}</div>
            <div class="tr-kpi-s">timp de recuperare</div>
          </div>
        </div>

        ${filtered.length ? `
          <div class="tr-card">
            <div class="tr-head">
              <h2>Evoluția volumului de studiu</h2>
              <span class="tr-pill">${isSingleDay ? 'Pe sesiuni' : spanDays <= 35 ? 'Pe zile' : 'Pe luni'}</span>
            </div>
            ${buildActivityChartSvg(filtered, range.startKey, range.endKey, isSingleDay)}
          </div>
        ` : ''}

        <div class="tr-card">
          <div class="tr-head">
            <h2>Distribuție pe Tag-urile Personale</h2>
            <span class="muted" style="font-size:10px;">${tagBreakdown.length} etichete folosite</span>
          </div>
          ${tagBarsHtml}
        </div>

        <div class="tr-card tr-card-table">
          <div class="tr-head">
            <h2>${esc(tableTitle)}</h2>
            <span class="muted" style="font-size:10px;">Generat la ${esc(nowStamp)}</span>
          </div>
          <table>
            <thead>${tableHead}</thead>
            <tbody>${tableRows}</tbody>
          </table>
        </div>

        <div class="tr-footer">
          <span>ChronoOS · Workspace Individual de Studiu</span>
          <span>Document generat la ${esc(nowStamp)}</span>
        </div>
      </div>
    `;

    return { html, fileName: `${range.slug}.pdf`, count: filtered.length, totalStudy, range };
  }

  async function downloadPdf(opts) {
    const doc = buildTranscriptDocument(opts);
    if (typeof window.html2pdf === 'function') {
      const holder = document.createElement('div');
      holder.style.position = 'fixed';
      holder.style.left = '-99999px';
      holder.style.top = '0';
      holder.style.width = '760px';
      holder.style.background = '#ffffff';
      holder.innerHTML = doc.html;
      document.body.appendChild(holder);
      try {
        await window.html2pdf()
          .set({
            margin: [8, 8, 8, 8],
            filename: doc.fileName,
            image: { type: 'jpeg', quality: 0.96 },
            html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
            pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
          })
          .from(holder.firstElementChild)
          .save();
        return doc;
      } finally {
        holder.remove();
      }
    }
    openPrintView(opts);
    return doc;
  }

  function openPrintView(opts) {
    const doc = buildTranscriptDocument(opts);
    const win = window.open('', '_blank', 'width=900,height=1100');
    if (!win) return doc;
    win.document.write(`<!DOCTYPE html><html lang="ro"><head><meta charset="UTF-8"><title>${esc(doc.fileName)}</title>
      <style>@media print { @page { size: A4; margin: 10mm; } body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; } } body { margin: 0; background: #fff; }</style>
      </head><body>${doc.html}<script>setTimeout(() => window.print(), 350);</script></body></html>`);
    win.document.close();
    return doc;
  }

  function downloadCsv(opts) {
    const range = getPeriodRange(opts.period, opts.customStart, opts.customEnd, opts.allSessions);
    const tagMap = {};
    (opts.tags || []).forEach((t) => { tagMap[t.id] = t.name; });
    const rows = [['Data', 'Ora inceput', 'Ora sfarsit', 'Mod', 'Tag Personal', 'Titlu/Notita', 'Secunde studiu', 'Secunde pauza', 'Scor Focus']];
    opts.allSessions
      .filter((s) => !s.disrupted && s.date >= range.startKey && s.date <= range.endKey)
      .forEach((s) => {
        rows.push([
          s.date,
          formatClock(s.startTime),
          formatClock(s.endTime),
          s.mode || 'flow',
          tagMap[s.tagId] || 'Fara tag',
          s.title || s.note || '',
          s.studySeconds || 0,
          s.pauseSeconds || 0,
          s.rating || ''
        ]);
      });

    const csv = '\uFEFF' + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${range.slug}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  function exportJsonBackup(fullUserData) {
    const blob = new Blob([JSON.stringify(fullUserData, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `ChronoOS_Backup_${toKey(new Date())}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  window.TranscriptExporter = {
    buildTranscriptDocument,
    downloadPdf,
    openPrintView,
    downloadCsv,
    exportJsonBackup,
    getPeriodRange
  };
})();
