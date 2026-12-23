import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import { TIME_OFF_TYPES } from './calc';
import { DAY_SHORT, formatDate, formatHM, weekday } from './time';

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function offText(r) {
  return r.offs
    .map((o) => `${TIME_OFF_TYPES[o.type]?.label ?? o.type}${o.minutes != null ? ` (${formatHM(o.minutes)} h)` : ''}`)
    .join(', ');
}

function dayTypeText(r) {
  if (r.holidayName) return esc(r.holidayName);
  const wd = weekday(r.date);
  if (wd === 6) return 'Saturday';
  if (wd === 0) return 'Sunday';
  return 'Weekday';
}

function scheduleText(settings) {
  const parts = [1, 2, 3, 4, 5].map((d) => {
    const s = settings.schedule[d];
    return `${DAY_SHORT[d]} ${s.work ? `${s.start}–${s.end}` : 'off'}`;
  });
  return `${parts.join(' · ')} · less ${settings.breakMinutes} min unpaid break`;
}

export function buildReportHtml({ title, periodLabel, days, totals, settings }) {
  const p = settings.profile;
  const generated = new Date().toLocaleString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const rows = days
    .map((r) => {
      const e = r.entry || {};
      const ot = r.worked == null ? '' : formatHM(r.overtime, { signed: true });
      const otClass = r.worked == null ? '' : r.overtime < 0 ? 'neg' : r.overtime > 0 ? 'pos' : '';
      const notes = [offText(r), e.note].filter(Boolean).map(esc).join(' — ');
      return `<tr class="${r.category === 'weekend' ? 'we' : ''}">
        <td class="nowrap">${esc(formatDate(r.date))}</td>
        <td>${dayTypeText(r)}</td>
        <td class="c">${esc(e.start || '')}</td>
        <td class="c">${esc(e.end || (e.start ? '…' : ''))}</td>
        <td class="c">${e.start && e.breakMin ? `${e.breakMin}m` : ''}</td>
        <td class="r">${r.worked == null ? '' : formatHM(r.worked)}</td>
        <td class="r">${r.category === 'weekend' ? '–' : formatHM(r.expected)}</td>
        <td class="r b ${otClass}">${ot}</td>
        <td class="notes">${notes}</td>
      </tr>`;
    })
    .join('');

  const contact = [p.phone, p.email].filter(Boolean).map(esc).join(' · ');
  const bf = totals.broughtForward;
  const bfRow = bf
    ? `<tr class="bf"><td colspan="5"><b>Brought forward</b> — overtime up to ${esc(formatDate(bf.upTo))}${bf.note ? ` (${esc(bf.note)})` : ''}</td><td></td><td></td><td class="r b">${formatHM(bf.weekday + bf.weekend, { signed: true })}</td><td class="notes">Weekday ${formatHM(bf.weekday)} · Weekend/PH ${formatHM(bf.weekend)}${bf.lieu ? ` · Lieu taken ${formatHM(bf.lieu)}` : ''}</td></tr>`
    : '';

  return `<!DOCTYPE html><html><head><meta charset="utf-8"/>
<style>
  @page { size: A4; margin: 14mm 12mm; }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, Roboto, 'Segoe UI', Arial, sans-serif; color: #1C2733; font-size: 10.5px; margin: 0; }
  .head { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 3px solid #1F4E79; padding-bottom: 10px; }
  h1 { font-size: 22px; margin: 0; color: #1F4E79; letter-spacing: .3px; }
  .sub { color: #5D6B7A; font-size: 11px; margin-top: 3px; }
  .who { text-align: right; font-size: 11px; line-height: 1.5; }
  .who b { font-size: 13px; }
  .period { margin: 12px 0 10px; font-size: 12px; }
  .period b { color: #1F4E79; }
  .grid { display: flex; gap: 8px; margin-bottom: 14px; }
  .box { flex: 1; border: 1px solid #DFE4EA; border-radius: 8px; padding: 8px 10px; }
  .box .l { font-size: 8.5px; text-transform: uppercase; letter-spacing: .5px; color: #5D6B7A; font-weight: 700; }
  .box .v { font-size: 17px; font-weight: 800; margin-top: 2px; }
  .box.total { background: #1F4E79; border-color: #1F4E79; color: #fff; }
  .box.total .l { color: #DCE6F2; }
  .box.bal { background: #E2F3E9; border-color: #BFE3CC; }
  table { width: 100%; border-collapse: collapse; }
  th { background: #EEF1F5; color: #1C2733; font-size: 9px; text-transform: uppercase; letter-spacing: .4px; text-align: left; padding: 6px 5px; border-bottom: 1px solid #C9D1DB; }
  td { padding: 5px; border-bottom: 1px solid #EEF1F5; vertical-align: top; }
  tr { page-break-inside: avoid; }
  tr.we td { background: #FDF7EC; }
  tr.bf td { background: #EEF1F5; }
  .c { text-align: center; } .r { text-align: right; } .b { font-weight: 700; } .nowrap { white-space: nowrap; }
  th.c { text-align: center; } th.r { text-align: right; }
  .pos { color: #2E8456; } .neg { color: #B3363C; }
  .notes { color: #3B4856; font-size: 9.5px; max-width: 170px; }
  tfoot td { font-weight: 800; border-top: 2px solid #1F4E79; border-bottom: none; padding-top: 7px; }
  .foot { margin-top: 14px; font-size: 9px; color: #5D6B7A; line-height: 1.5; }
  .sign { display: flex; gap: 40px; margin-top: 34px; font-size: 10px; }
  .sign div { flex: 1; border-top: 1px solid #1C2733; padding-top: 4px; color: #5D6B7A; }
  .empty { padding: 20px; text-align: center; color: #5D6B7A; border: 1px dashed #C9D1DB; border-radius: 8px; }
</style></head><body>
  <div class="head">
    <div><h1>${esc(title)}</h1><div class="sub">Generated ${esc(generated)}</div></div>
    <div class="who"><b>${esc(p.name)}</b>${p.employer ? `<br/><b>${esc(p.employer)}</b>` : ''}${contact ? `<br/>${contact}` : ''}</div>
  </div>
  <div class="period">Period: <b>${esc(periodLabel)}</b> &nbsp;·&nbsp; ${totals.daysWorked} day${totals.daysWorked === 1 ? '' : 's'} worked &nbsp;·&nbsp; ${formatHM(totals.worked)} h worked in total</div>
  <div class="grid">
    <div class="box"><div class="l">Weekday overtime</div><div class="v">${formatHM(totals.weekday)} h</div></div>
    <div class="box"><div class="l">Weekend &amp; public holidays</div><div class="v">${formatHM(totals.weekend)} h</div></div>
    <div class="box total"><div class="l">Total overtime</div><div class="v">${formatHM(totals.total)} h</div></div>
    <div class="box"><div class="l">Time off in lieu taken</div><div class="v">${formatHM(totals.lieu)} h</div></div>
    <div class="box bal"><div class="l">Balance owed</div><div class="v">${formatHM(totals.balance)} h</div></div>
  </div>
  ${
    days.length || bf
      ? `<table>
    <thead><tr><th>Date</th><th>Day</th><th class="c">Start</th><th class="c">End</th><th class="c">Break</th><th class="r">Worked</th><th class="r">Normal</th><th class="r">Overtime</th><th>Notes</th></tr></thead>
    <tbody>${bfRow}${rows}</tbody>
    <tfoot><tr><td colspan="5">Totals</td><td class="r">${formatHM(totals.worked)}</td><td></td><td class="r">${formatHM(totals.total, { signed: true })}</td><td></td></tr></tfoot>
  </table>`
      : '<div class="empty">No hours or time off recorded in this period.</div>'
  }
  <div class="foot">
    Times are hours:minutes. Normal hours: ${esc(scheduleText(settings))}.<br/>
    Weekday overtime is time worked beyond normal hours (a short day counts as negative). All time worked on Saturdays, Sundays and public holidays counts as overtime.
    Leave reduces the normal hours expected for that day; time off in lieu is deducted from the overtime balance.
  </div>
  <div class="sign"><div>Employee signature</div><div>Manager signature</div><div>Date</div></div>
</body></html>`;
}

const A4 = { width: 595, height: 842 };

async function makePdf(report, fileName) {
  const { uri } = await Print.printToFileAsync({ html: buildReportHtml(report), ...A4 });
  const src = new File(uri);
  const dest = new File(Paths.cache, fileName);
  if (dest.exists) dest.delete();
  src.moveSync(dest);
  return dest.uri;
}

export function reportFileName(start, end) {
  return start === end ? `Overtime_${start}.pdf` : `Overtime_${start}_to_${end}.pdf`;
}

/** Create the PDF and open the share sheet (email, WhatsApp, Drive, Files…). */
export async function sharePdf(report, fileName) {
  const uri = await makePdf(report, fileName);
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Share overtime report', UTI: 'com.adobe.pdf' });
}

/** Open the system print dialog, which also offers "Save as PDF" to Downloads. */
export async function printReport(report) {
  await Print.printAsync({ html: buildReportHtml(report), ...A4 });
}
