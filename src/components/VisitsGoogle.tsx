// Google Analytics tables of the owner-only /visits page — XAIHT.
import type { GaRange, GaReport, GaTable } from '@contracts/analytics';
import type { VisitsCopy } from '@/i18n/visits';

const card = 'rounded-lg border border-[#222] bg-[#111] p-5';
const RANGES: GaRange[] = ['today', 'yesterday', '7days', '28days'];
const SCOPE = 'https://www.googleapis.com/auth/analytics.readonly';

interface Props {
  c: VisitsCopy;
  stamp: (iso: string) => string;
  realtime: GaReport | undefined;
  realtimeError: string;
  reports: GaReport | undefined;
  reportsError: string;
  reportsLoading: boolean;
  range: GaRange;
  onRange: (range: GaRange) => void;
}

function Problem({ c, report }: { c: VisitsCopy; report: GaReport }) {
  const g = c.ga;
  if (!report.problem) return null;
  if (report.problem === 'access') {
    return (
      <div role="alert" className="mb-4 rounded border border-[#5a4a1e] bg-[#1a160b] p-4 text-sm" data-testid="visits-ga-access">
        <p className="mb-2 font-semibold text-[#e6c36a]">{g.accessTitle}</p>
        <ol className="list-decimal space-y-1 pl-5 text-[#ddd]">
          {g.accessSteps(report.serviceAccount).map((step) => <li key={step} className="break-words">{step}</li>)}
        </ol>
        <a
          className="xaiht-btn xaiht-btn-outline mt-3 inline-block"
          href={`https://analytics.google.com/analytics/web/#/p${report.propertyId}/admin/suiteusermanagement/property`}
          target="_blank"
          rel="noopener noreferrer"
        >
          {g.accessOpen}
        </a>
        <p className="mt-3 break-all font-mono text-xs text-[#999]">{report.reason}</p>
      </div>
    );
  }
  const label =
    report.problem === 'not-configured' ? g.notConfigured
      : report.problem === 'api-disabled' ? g.apiDisabled
        : report.problem === 'credentials' ? g.credentials
          : g.other;
  return (
    <div role="alert" className="mb-4 rounded border border-[#4a2a26] bg-[#1a0f0e] p-4 text-sm" data-testid="visits-ga-problem">
      <p className="font-semibold text-[#e6a79c]">{label}</p>
      {report.reason && <p className="mt-2 break-all font-mono text-xs text-[#999]">{report.reason}</p>}
    </div>
  );
}

function TableView({ c, report, table }: { c: VisitsCopy; report: GaReport; table: GaTable }) {
  const g = c.ga;
  const columns = [...table.dimensions, ...table.metrics];
  return (
    <section className={`${card} overflow-x-auto`} data-testid="visits-ga-table">
      <h4 className="font-semibold text-[#f0f0f0]">
        {g.tables[table.id] ?? table.id}
        <span className="ml-2 font-mono text-xs font-normal text-[#888]">{table.id}</span>
      </h4>
      <p className="mt-1 break-all font-mono text-xs text-[#888]">
        {g.endpoint}: POST {report.api}/properties/{report.propertyId}:{table.method}
      </p>
      <details className="mt-1 text-xs text-[#888]">
        <summary className="cursor-pointer">{g.request}</summary>
        <pre className="mt-2 overflow-x-auto rounded bg-[#0a0a0a] p-3 text-[#bbb]">{JSON.stringify(table.request, null, 2)}</pre>
      </details>
      {table.error ? (
        <p role="alert" className="mt-3 break-all font-mono text-xs text-[#e6a79c]">{table.error}</p>
      ) : table.rows.length === 0 ? (
        <p className="mt-3 text-sm text-[#888]">{g.noRows}</p>
      ) : (
        <table className="mt-3 w-full text-left text-xs">
          <thead className="font-mono text-[#888]">
            <tr>
              {columns.map((name, index) => (
                <th key={name} className={`py-1 pr-3 font-normal ${index >= table.dimensions.length ? 'text-right' : ''}`}>{name}</th>
              ))}
            </tr>
          </thead>
          <tbody className="text-[#ddd]">
            {table.rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="border-t border-[#1c1c1c]">
                {row.map((value, index) => (
                  <td
                    key={index}
                    className={`py-1 pr-3 ${index >= table.dimensions.length ? 'text-right font-semibold' : 'break-all font-mono text-[#ccc]'}`}
                  >
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {!table.error && (
        <p className="mt-2 text-xs text-[#777]">
          {table.rows.length}{table.rowCount > table.rows.length ? ` / ${table.rowCount}` : ''} {g.rows}
          {table.timeZone && ` · ${g.timeZone}: ${table.timeZone}`}
        </p>
      )}
      {table.thresholded && <p className="mt-1 text-xs text-[#e6c36a]">{g.thresholded}</p>}
      {table.dataLoss && <p className="mt-1 text-xs text-[#e6c36a]">{g.dataLoss}</p>}
    </section>
  );
}

export default function VisitsGoogle({ c, stamp, realtime, realtimeError, reports, reportsError, reportsLoading, range, onRange }: Props) {
  const g = c.ga;
  const any = realtime ?? reports;
  const quota = (reports?.quota.length ? reports.quota : realtime?.quota) ?? [];
  return (
    <section className="mt-12" data-testid="visits-google">
      <h2 className="mb-2 text-2xl font-bold text-[#f0f0f0]">{g.title}</h2>
      <p className="mb-4 max-w-4xl text-sm text-[#999]" style={{ lineHeight: 1.6 }}>{g.intro}</p>

      {any && any.problem !== 'not-configured' && (
        <dl className="mb-6 grid gap-x-6 gap-y-1 font-mono text-xs text-[#aaa] md:grid-cols-[max-content_1fr]">
          <dt className="text-[#777]">{g.api}</dt><dd className="break-all">{any.api}</dd>
          <dt className="text-[#777]">{g.property}</dt><dd>properties/{any.propertyId}</dd>
          <dt className="text-[#777]">{g.stream}</dt><dd>{any.measurementId || '—'}</dd>
          <dt className="text-[#777]">{g.account}</dt><dd className="break-all">{any.serviceAccount || '—'}</dd>
          <dt className="text-[#777]">{g.scope}</dt><dd className="break-all">{SCOPE}</dd>
        </dl>
      )}

      <h3 className="mb-1 text-lg font-semibold text-[#f0f0f0]">{g.realtime}</h3>
      <p className="mb-3 text-sm text-[#888]">
        {g.realtimeNote}
        {realtime?.fetchedAt && ` ${g.fetched} ${stamp(realtime.fetchedAt)}.`}
      </p>
      {realtimeError && <p role="alert" className="mb-3 text-sm text-[#e6a79c]">{g.failed} {realtimeError}</p>}
      {!realtime && !realtimeError && <p role="status" className="mb-3 text-sm text-[#aaa]">{g.loading}</p>}
      {realtime && <Problem c={c} report={realtime} />}
      {realtime && !realtime.problem && (
        <div className="grid gap-4 lg:grid-cols-2">
          {realtime.tables.map((table) => <TableView key={table.id} c={c} report={realtime} table={table} />)}
        </div>
      )}

      <h3 className="mb-1 mt-10 text-lg font-semibold text-[#f0f0f0]">{g.reports}</h3>
      <p className="mb-3 text-sm text-[#888]">
        {g.reportsNote}
        {reports?.fetchedAt && ` ${g.fetched} ${stamp(reports.fetchedAt)}.`}
      </p>
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label={g.reports}>
        {RANGES.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={range === value}
            onClick={() => onRange(value)}
            className={`rounded border px-3 py-1 text-sm ${range === value ? 'border-[#c9a96e] text-[#c9a96e]' : 'border-[#333] text-[#aaa] hover:border-[#555]'}`}
          >
            {g.ranges[value]}
          </button>
        ))}
      </div>
      {reportsError && <p role="alert" className="mb-3 text-sm text-[#e6a79c]">{g.failed} {reportsError}</p>}
      {(reportsLoading || (!reports && !reportsError)) && <p role="status" className="mb-3 text-sm text-[#aaa]">{g.loading}</p>}
      {reports && reports.problem !== realtime?.problem && <Problem c={c} report={reports} />}
      {reports && !reports.problem && (
        <div className={`grid gap-4 lg:grid-cols-2 ${reportsLoading ? 'opacity-60' : ''}`}>
          {reports.tables.map((table) => <TableView key={table.id} c={c} report={reports} table={table} />)}
        </div>
      )}

      {quota.length > 0 && (
        <section className={`${card} mt-6 overflow-x-auto`}>
          <h4 className="mb-2 font-semibold text-[#f0f0f0]">{g.quota}</h4>
          <table className="w-full text-left text-xs">
            <thead className="text-[#888]">
              <tr>
                <th className="py-1 pr-3 font-normal" />
                <th className="py-1 pr-3 text-right font-normal">{g.used}</th>
                <th className="py-1 text-right font-normal">{g.left}</th>
              </tr>
            </thead>
            <tbody className="text-[#ddd]">
              {quota.map((row) => (
                <tr key={row.name} className="border-t border-[#1c1c1c]">
                  <td className="py-1 pr-3 font-mono text-[#ccc]">{row.name}</td>
                  <td className="py-1 pr-3 text-right">{row.consumed}</td>
                  <td className="py-1 text-right">{row.remaining}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </section>
  );
}
