// Every request that reaches the site, for its owner only — XAIHT.
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { SITE_TIME_ZONE, type AccessClient, type AccessHit, type AccessKind, type GaRange } from '@contracts/analytics';
import Navigation from '@/components/Navigation';
import VisitsGoogle from '@/components/VisitsGoogle';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/i18n/context';
import { localizePath } from '@/i18n/editions';
import { visitsCopy } from '@/i18n/visits';
import { trpc } from '@/lib/trpc';
import {
  PERIOD_SECONDS, breakdowns, bucketHits, filterHits, formatBytes, hitsToCsv, minuteSeries, siteHostNames, summarize, trpcErrorCode,
  zoneOffsetSeconds, type Count, type Period,
} from '@/lib/visits';

const card = 'rounded-lg border border-[#222] bg-[#111] p-5';
const PAGE_SIZE = 100;
const VISITOR_ROWS = 500;
const LIVE_ROWS = 60;
const PERIODS: Period[] = ['day', 'hour', 'quarter', 'minute'];
const CLIENTS: AccessClient[] = ['human', 'app', 'robot', 'scanner', 'unknown'];
const KINDS: AccessKind[] = ['page', 'api', 'asset', 'other', 'probe'];
const CLIENT_COLOR: Record<AccessClient, string> = {
  human: 'text-[#c9a96e]', app: 'text-[#7fb2d9]', robot: 'text-[#999]', scanner: 'text-[#e07a6a]', unknown: 'text-[#b79ad6]',
};
const th = 'whitespace-nowrap py-1 pr-3 font-normal';
const thRight = `${th} text-right`;
const td = 'whitespace-nowrap py-1 pr-3';
const tdRight = `${td} text-right`;
const select = 'rounded border border-[#333] bg-[#0a0a0a] px-2 py-1 text-sm text-[#ddd]';

function statusColor(status: number): string {
  if (status >= 500) return 'text-[#e07a6a]';
  if (status >= 400) return 'text-[#e6c36a]';
  if (status >= 300) return 'text-[#888]';
  return 'text-[#9fd08f]';
}

function Stat({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="rounded border border-[#222] bg-[#111] px-4 py-3">
      <p className="text-xs text-[#888]">{label}</p>
      <p className={`font-extrabold ${strong ? 'text-[#c9a96e]' : 'text-[#e8e8e8]'}`} style={{ fontSize: '1.5rem', lineHeight: 1.2 }}>{value}</p>
    </div>
  );
}

function CountTable({ title, rows, countLabel, extraLabel, empty, number, label }: {
  title: string;
  rows: Count[];
  countLabel: string;
  extraLabel?: string;
  empty: string;
  number: (value: number) => string;
  label?: (key: string) => string;
}) {
  return (
    <section className={`${card} overflow-x-auto`}>
      <h3 className="mb-2 font-semibold text-[#f0f0f0]">{title}</h3>
      {rows.length === 0 ? <p className="text-sm text-[#888]">{empty}</p> : (
        <table className="w-full text-left text-xs">
          <thead className="text-[#888]">
            <tr>
              <th className="py-1 pr-3 font-normal" />
              <th className="py-1 text-right font-normal">{countLabel}</th>
              {extraLabel && <th className="py-1 pl-3 text-right font-normal">{extraLabel}</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-t border-[#1c1c1c]">
                <td className="break-all py-1 pr-3 font-mono text-[#ccc]">{label ? label(row.key) : row.key}</td>
                <td className="py-1 text-right font-semibold text-[#e8e8e8]">{number(row.count)}</td>
                {extraLabel && <td className="py-1 pl-3 text-right text-[#c9a96e]">{number(row.extra)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export default function Visits() {
  const { isAuthenticated, isLoading } = useAuth({ redirectOnUnauthenticated: true });
  const { lang } = useLanguage();
  const c = visitsCopy[lang];
  const locale = lang === 'es' ? 'es-MX' : 'en-US';

  const [day, setDay] = useState('');
  const [period, setPeriod] = useState<Period>('day');
  const [auto, setAuto] = useState(true);
  const [range, setRange] = useState<GaRange>('today');
  const [hideApp, setHideApp] = useState(true);
  const [client, setClient] = useState<AccessClient | 'all'>('all');
  const [kind, setKind] = useState<AccessKind | 'all'>('all');
  const [status, setStatus] = useState('all');
  const [text, setText] = useState('');
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState('');

  const refetchInterval = auto ? 30_000 : false;
  const accesses = trpc.analytics.accesses.useQuery(day ? { day } : undefined, {
    enabled: isAuthenticated, retry: false, refetchOnWindowFocus: false, refetchInterval, placeholderData: (previous) => previous,
  });
  const realtime = trpc.analytics.googleRealtime.useQuery(undefined, {
    enabled: isAuthenticated, retry: false, refetchOnWindowFocus: false, refetchInterval,
  });
  const reports = trpc.analytics.googleReports.useQuery({ range }, {
    enabled: isAuthenticated, retry: false, refetchOnWindowFocus: false, placeholderData: (previous) => previous,
  });

  const report = accesses.data;
  const timeZone = report?.timeZone ?? SITE_TIME_ZONE;
  const format = useMemo(() => ({
    second: new Intl.DateTimeFormat(locale, { timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }),
    minute: new Intl.DateTimeFormat(locale, { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
    full: new Intl.DateTimeFormat(locale, {
      timeZone, year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    }),
    weekday: new Intl.DateTimeFormat(locale, { timeZone: 'UTC', weekday: 'short' }),
  }), [locale, timeZone]);
  const number = (value: number) => value.toLocaleString(locale);
  const clock = (seconds: number) => format.second.format(new Date(seconds * 1000));
  const stamp = (iso: string) => (iso ? format.full.format(new Date(iso)) : '—');
  const dayLabel = (value: string) => `${value} ${format.weekday.format(new Date(`${value}T12:00:00Z`))}`;

  const derived = useMemo(() => {
    if (!report) return null;
    const now = Date.parse(report.readAt) / 1000;
    return {
      now,
      offset: zoneOffsetSeconds(report.hits[0]?.t ?? now, report.timeZone),
      liveTotals: summarize(report.live),
      series: minuteSeries(report.live, now, report.liveMinutes),
      tables: breakdowns(report.hits, report.visitors, report.agents, report.referers, siteHostNames(window.location.hostname)),
    };
  }, [report]);

  const buckets = useMemo(() => {
    if (!report || !derived || period === 'day') return [];
    return bucketHits(report.hits, PERIOD_SECONDS[period], derived.offset, period === 'hour');
  }, [report, derived, period]);

  const filtered = useMemo(() => {
    if (!report) return [];
    return filterHits(report.hits, { client, kind, status, text }, report.agents, report.referers).reverse();
  }, [report, client, kind, status, text]);

  const forbidden = [accesses.error, realtime.error, reports.error].some((error) => trpcErrorCode(error) === 'FORBIDDEN');
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const shown = filtered.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);
  const selected = report?.days.find((entry) => entry.day === report.day);
  const liveRows = report ? report.live.filter((hit) => !hideApp || hit.c !== 'app').slice(-LIVE_ROWS).reverse() : [];
  const seriesMax = derived ? Math.max(1, ...derived.series.map((entry) => entry.requests)) : 1;
  const dayMax = report ? Math.max(1, ...report.days.map((entry) => entry.requests)) : 1;
  const bucketMax = Math.max(1, ...buckets.map((entry) => entry.requests));

  const chooseDay = (value: string) => {
    setDay(value);
    setPage(0);
    setOpen('');
  };
  const filterBy = (value: string) => {
    setText(value);
    setClient('all');
    setKind('all');
    setStatus('all');
    setPage(0);
    document.getElementById('visits-requests')?.scrollIntoView({ behavior: 'smooth' });
  };
  const refreshAll = () => {
    void accesses.refetch();
    void realtime.refetch();
    void reports.refetch();
  };
  const downloadCsv = () => {
    if (!report) return;
    const url = URL.createObjectURL(new Blob([hitsToCsv(filtered, report.agents, report.referers)], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `xaiht-requests-${report.day}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const hitRow = (hit: AccessHit, key: string, withDetails: boolean) => {
    const agent = report?.agents[hit.a] ?? '';
    const referer = hit.r >= 0 ? report?.referers[hit.r] ?? '' : '';
    const expanded = withDetails && open === key;
    return [
      <tr
        key={key}
        className={`border-t border-[#1c1c1c] align-top ${withDetails ? 'cursor-pointer hover:bg-[#161616]' : ''}`}
        onClick={withDetails ? () => setOpen(expanded ? '' : key) : undefined}
      >
        <td className={`${td} font-mono text-[#aaa]`}>{clock(hit.t)}</td>
        <td className={`${td} font-mono text-[#ddd]`}>{hit.ip}</td>
        <td className={`${td} ${CLIENT_COLOR[hit.c]}`}>{c.clients[hit.c]}</td>
        <td className={`${td} text-[#aaa]`}>{c.kinds[hit.k]}</td>
        <td className={`${td} font-mono text-[#aaa]`}>{hit.m}</td>
        <td className="max-w-[26rem] break-all py-1 pr-3 font-mono text-[#ddd]">{hit.p}</td>
        <td className={`${td} font-mono font-semibold ${statusColor(hit.s)}`}>{hit.s}</td>
        <td className={`${tdRight} font-mono text-[#aaa]`}>{number(hit.b)}</td>
        <td className="max-w-[14rem] truncate py-1 pr-3 font-mono text-[#888]" title={referer}>{referer || '—'}</td>
        <td className="max-w-[20rem] truncate py-1 font-mono text-[#888]" title={agent}>{agent || '—'}</td>
      </tr>,
      expanded && (
        <tr key={`${key}-details`} className="bg-[#0d0d0d]">
          <td colSpan={10} className="px-3 py-2 font-mono text-xs text-[#bbb]">
            <div className="break-all">{new Date(hit.t * 1000).toISOString()} · {hit.ip} · {hit.m} {hit.p} {hit.h} · {hit.s} · {number(hit.b)} B</div>
            <div className="break-all">{c.hits.referer}: {referer || '—'}</div>
            <div className="break-all">{c.hits.agent}: {agent || '—'}</div>
            <button type="button" className="mt-1 underline" onClick={(event) => { event.stopPropagation(); filterBy(hit.ip); }}>
              {c.hits.ip}: {hit.ip}
            </button>
          </td>
        </tr>
      ),
    ];
  };

  const hitHead = (
    <thead className="text-[#888]">
      <tr>
        <th className={th}>{c.hits.time}</th>
        <th className={th}>{c.hits.ip}</th>
        <th className={th}>{c.hits.who}</th>
        <th className={th}>{c.hits.kind}</th>
        <th className={th}>{c.hits.method}</th>
        <th className={th}>{c.hits.path}</th>
        <th className={th}>{c.hits.status}</th>
        <th className={thRight}>{c.hits.bytes}</th>
        <th className={th}>{c.hits.referer}</th>
        <th className={th}>{c.hits.agent}</th>
      </tr>
    </thead>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navigation />
      {!isLoading && isAuthenticated && (
        <main className="mx-auto max-w-[1700px] px-6 pb-16 pt-28" data-testid="visits-page">
          <h1 className="mb-2 font-extrabold text-[#f0f0f0]" style={{ fontSize: 'clamp(2rem, 5vw, 3rem)' }}>{c.title}</h1>
          <p className="mb-2 max-w-4xl text-[#999]">{c.intro}</p>
          <p className="mb-2 max-w-4xl text-sm text-[#c9a96e]">{c.ownerOnly}</p>
          <p className="mb-6 max-w-4xl text-sm text-[#888]" style={{ lineHeight: 1.6 }}>{c.sourceLine}</p>

          {forbidden ? (
            <p role="alert" className="text-[#ddd]" data-testid="visits-forbidden">{c.forbidden}</p>
          ) : (
            <>
              <div className="mb-6 flex flex-wrap items-center gap-3">
                <button type="button" className="xaiht-btn xaiht-btn-outline" onClick={refreshAll} disabled={accesses.isFetching}>{c.refresh}</button>
                <label className="flex items-center gap-2 text-sm text-[#bbb]">
                  <input type="checkbox" checked={auto} onChange={(event) => setAuto(event.target.checked)} />
                  {c.auto}
                </label>
                <Link to={localizePath('/stats', lang)} className="xaiht-btn xaiht-btn-outline">{c.downloads}</Link>
                <a href="https://analytics.google.com/" target="_blank" rel="noopener noreferrer" className="xaiht-btn xaiht-btn-outline">{c.openGa}</a>
              </div>

              {accesses.isPending && !accesses.error && <p role="status" className="text-[#aaa]">{c.loading}</p>}
              {accesses.error && (
                <p role="alert" className="text-[#ddd]">
                  {c.failed} {accesses.error.message}{' '}
                  <button type="button" className="underline" onClick={() => void accesses.refetch()}>{c.retry}</button>
                </p>
              )}
              {report && !report.available && (
                <div role="alert" className="rounded border border-[#4a2a26] bg-[#1a0f0e] p-4 text-sm" data-testid="visits-unavailable">
                  <p className="font-semibold text-[#e6a79c]">{c.unavailable}</p>
                  <p className="mt-2 break-all font-mono text-xs text-[#999]">{report.source.directory} · {report.reason}</p>
                </div>
              )}

              {report?.available && derived && (
                <div className={accesses.isPlaceholderData ? 'opacity-60' : ''}>
                  <p className="mb-6 text-sm text-[#777]" data-testid="visits-read-at">{c.readAt} {stamp(report.readAt)}. {c.zone}</p>

                  {/* ── Right now ─────────────────────────────────────────── */}
                  <section data-testid="visits-live">
                    <h2 className="mb-1 text-2xl font-bold text-[#f0f0f0]">{c.live.title(report.liveMinutes)}</h2>
                    <p className="mb-4 text-sm text-[#888]">{c.live.note}</p>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-6">
                      <Stat label={c.labels.requests} value={number(derived.liveTotals.requests)} strong />
                      <Stat label={c.labels.pageOpens} value={number(derived.liveTotals.pageOpens)} />
                      <Stat label={c.labels.humanPageOpens} value={number(derived.liveTotals.humanPageOpens)} strong />
                      <Stat label={c.labels.humans} value={number(derived.liveTotals.humans)} strong />
                      <Stat label={c.labels.ips} value={number(derived.liveTotals.ips)} />
                      <Stat label={c.labels.app} value={number(derived.liveTotals.app)} />
                      <Stat label={c.labels.robots} value={number(derived.liveTotals.robot)} />
                      <Stat label={c.labels.scanners} value={number(derived.liveTotals.scanner)} />
                      <Stat label={c.labels.unknown} value={number(derived.liveTotals.unknown)} />
                      <Stat label={c.labels.api} value={number(derived.liveTotals.api)} />
                      <Stat label={c.labels.probes} value={number(derived.liveTotals.probes)} />
                      <Stat label={c.labels.errors} value={number(derived.liveTotals.errors)} />
                    </div>
                    <div className={`${card} mt-4`}>
                      <div className="flex h-24 items-end gap-px" role="img" aria-label={c.live.chart(report.liveMinutes)}>
                        {derived.series.map((entry) => (
                          <div
                            key={entry.minutesAgo}
                            className="relative flex-1 bg-[#333]"
                            style={{ height: `${Math.max(2, (entry.requests / seriesMax) * 100)}%` }}
                            title={`-${entry.minutesAgo} min · ${entry.requests} · ${c.labels.humans}: ${entry.human}`}
                          >
                            <div className="absolute bottom-0 left-0 right-0 bg-[#c9a96e]" style={{ height: `${entry.requests ? (entry.human / entry.requests) * 100 : 0}%` }} />
                          </div>
                        ))}
                      </div>
                      <p className="mt-2 text-xs text-[#777]">{c.live.chart(report.liveMinutes)}</p>
                    </div>
                    <div className={`${card} mt-4 overflow-x-auto`}>
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
                        <h3 className="font-semibold text-[#f0f0f0]">{c.live.latest}</h3>
                        <label className="flex items-center gap-2 text-sm text-[#bbb]">
                          <input type="checkbox" checked={hideApp} onChange={(event) => setHideApp(event.target.checked)} />
                          {c.live.hideApp}
                        </label>
                      </div>
                      {liveRows.length === 0 ? <p className="text-sm text-[#888]">{c.live.none}</p> : (
                        <table className="w-full text-left text-xs" data-testid="visits-live-table">
                          {hitHead}
                          <tbody>{liveRows.map((hit, index) => hitRow(hit, `live-${hit.t}-${index}`, false))}</tbody>
                        </table>
                      )}
                    </div>
                  </section>

                  {/* ── By period ─────────────────────────────────────────── */}
                  <section className="mt-12" data-testid="visits-periods">
                    <h2 className="mb-3 text-2xl font-bold text-[#f0f0f0]">{c.period.title}</h2>
                    <div className="mb-3 flex flex-wrap items-center gap-2" role="group" aria-label={c.period.title}>
                      {PERIODS.map((value) => (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={period === value}
                          data-testid={`visits-period-${value}`}
                          onClick={() => setPeriod(value)}
                          className={`rounded border px-3 py-1 text-sm ${period === value ? 'border-[#c9a96e] text-[#c9a96e]' : 'border-[#333] text-[#aaa] hover:border-[#555]'}`}
                        >
                          {c.period[value]}
                        </button>
                      ))}
                      <span className="ml-3 text-sm text-[#888]">{c.period.shown}:</span>
                      <select className={select} value={report.day} onChange={(event) => chooseDay(event.target.value)} aria-label={c.period.shown} data-testid="visits-day-select">
                        {!report.days.some((entry) => entry.day === report.day) && <option value={report.day}>{dayLabel(report.day)}</option>}
                        {report.days.map((entry) => <option key={entry.day} value={entry.day}>{dayLabel(entry.day)}</option>)}
                      </select>
                      {day && <button type="button" className="text-sm text-[#c9a96e] underline" onClick={() => chooseDay('')}>{c.period.today}</button>}
                    </div>
                    <p className="mb-3 text-sm text-[#888]">
                      {period === 'day' ? `${c.period.dayNote} ${c.period.partial}` : c.period.periodsOf(dayLabel(report.day))}
                    </p>
                    {period !== 'day' && report.hitsOmitted > 0 && <p className="mb-3 text-sm text-[#e6c36a]">{c.period.omitted(report.hitsOmitted)}</p>}

                    <div className={`${card} overflow-x-auto`}>
                      {period === 'day' ? (
                        <table className="w-full text-left text-xs" data-testid="visits-days">
                          <thead className="text-[#888]">
                            <tr>
                              <th className={th}>{c.period.day}</th>
                              <th className={thRight}>{c.labels.requests}</th>
                              <th className={th} />
                              <th className={thRight}>{c.labels.pageOpens}</th>
                              <th className={thRight}>{c.labels.humanPageOpens}</th>
                              <th className={thRight}>{c.labels.humans}</th>
                              <th className={thRight}>{c.labels.ips}</th>
                              <th className={thRight}>{c.labels.app}</th>
                              <th className={thRight}>{c.labels.robots}</th>
                              <th className={thRight}>{c.labels.scanners}</th>
                              <th className={thRight}>{c.labels.unknown}</th>
                              <th className={thRight}>{c.labels.api}</th>
                              <th className={thRight}>{c.labels.probes}</th>
                              <th className={thRight}>{c.labels.errors4xx}</th>
                              <th className={thRight}>{c.labels.errors5xx}</th>
                              <th className={thRight}>{c.labels.bytes}</th>
                              <th className={thRight}>{c.labels.ownPolls}</th>
                            </tr>
                          </thead>
                          <tbody className="text-[#ddd]">
                            {report.days.map((entry) => (
                              <tr
                                key={entry.day}
                                className={`cursor-pointer border-t border-[#1c1c1c] hover:bg-[#161616] ${entry.day === report.day ? 'bg-[#17140d]' : ''}`}
                                onClick={() => chooseDay(entry.day)}
                              >
                                <td className={`${td} font-mono ${entry.day === report.day ? 'text-[#c9a96e]' : ''}`}>{dayLabel(entry.day)}</td>
                                <td className={`${tdRight} font-semibold`}>{number(entry.requests)}</td>
                                <td className="w-32 py-1 pr-3"><div className="h-1.5 bg-[#c9a96e]" style={{ width: `${(entry.requests / dayMax) * 100}%` }} /></td>
                                <td className={tdRight}>{number(entry.pageOpens)}</td>
                                <td className={`${tdRight} text-[#c9a96e]`}>{number(entry.humanPageOpens)}</td>
                                <td className={`${tdRight} font-semibold text-[#c9a96e]`}>{number(entry.humans)}</td>
                                <td className={tdRight}>{number(entry.uniqueIps)}</td>
                                <td className={tdRight}>{number(entry.appRequests)}</td>
                                <td className={tdRight}>{number(entry.robotRequests)}</td>
                                <td className={tdRight}>{number(entry.scannerRequests)}</td>
                                <td className={tdRight}>{number(entry.unknownRequests)}</td>
                                <td className={tdRight}>{number(entry.apiCalls)}</td>
                                <td className={tdRight}>{number(entry.probes)}</td>
                                <td className={tdRight}>{number(entry.errors4xx)}</td>
                                <td className={tdRight}>{number(entry.errors5xx)}</td>
                                <td className={tdRight}>{formatBytes(entry.bytes)}</td>
                                <td className={`${tdRight} text-[#777]`}>{number(entry.ownPolls)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : buckets.length === 0 ? <p className="text-sm text-[#888]">{c.none}</p> : (
                        <table className="w-full text-left text-xs" data-testid="visits-buckets">
                          <thead className="text-[#888]">
                            <tr>
                              <th className={th}>{c.period.time}</th>
                              <th className={thRight}>{c.labels.requests}</th>
                              <th className={th} />
                              <th className={thRight}>{c.labels.pageOpens}</th>
                              <th className={thRight}>{c.labels.humanPageOpens}</th>
                              <th className={thRight}>{c.labels.humans}</th>
                              <th className={thRight}>{c.labels.ips}</th>
                              <th className={thRight}>{c.labels.app}</th>
                              <th className={thRight}>{c.labels.robots}</th>
                              <th className={thRight}>{c.labels.scanners}</th>
                              <th className={thRight}>{c.labels.unknown}</th>
                              <th className={thRight}>{c.labels.api}</th>
                              <th className={thRight}>{c.labels.probes}</th>
                              <th className={thRight}>{c.labels.errors}</th>
                              <th className={thRight}>{c.labels.bytes}</th>
                            </tr>
                          </thead>
                          <tbody className="text-[#ddd]">
                            {buckets.map((entry) => (
                              <tr key={entry.start} className="border-t border-[#1c1c1c]">
                                <td className={`${td} font-mono`}>{format.minute.format(new Date(entry.start * 1000))}</td>
                                <td className={`${tdRight} font-semibold`}>{number(entry.requests)}</td>
                                <td className="w-32 py-1 pr-3"><div className="h-1.5 bg-[#c9a96e]" style={{ width: `${(entry.requests / bucketMax) * 100}%` }} /></td>
                                <td className={tdRight}>{number(entry.pageOpens)}</td>
                                <td className={`${tdRight} text-[#c9a96e]`}>{number(entry.humanPageOpens)}</td>
                                <td className={`${tdRight} font-semibold text-[#c9a96e]`}>{number(entry.humans)}</td>
                                <td className={tdRight}>{number(entry.ips)}</td>
                                <td className={tdRight}>{number(entry.app)}</td>
                                <td className={tdRight}>{number(entry.robot)}</td>
                                <td className={tdRight}>{number(entry.scanner)}</td>
                                <td className={tdRight}>{number(entry.unknown)}</td>
                                <td className={tdRight}>{number(entry.api)}</td>
                                <td className={tdRight}>{number(entry.probes)}</td>
                                <td className={tdRight}>{number(entry.errors)}</td>
                                <td className={tdRight}>{formatBytes(entry.bytes)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </section>

                  {/* ── The chosen day ────────────────────────────────────── */}
                  <section className="mt-12" data-testid="visits-day">
                    <h2 className="mb-3 text-2xl font-bold text-[#f0f0f0]">{c.details.title(dayLabel(report.day))}</h2>
                    {selected && (
                      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
                        <Stat label={c.labels.requests} value={number(selected.requests)} strong />
                        <Stat label={c.labels.pageOpens} value={number(selected.pageOpens)} />
                        <Stat label={c.labels.humanPageOpens} value={number(selected.humanPageOpens)} strong />
                        <Stat label={c.labels.humans} value={number(selected.humans)} strong />
                        <Stat label={c.labels.ips} value={number(selected.uniqueIps)} />
                        <Stat label={c.labels.app} value={number(selected.appRequests)} />
                        <Stat label={c.labels.robots} value={number(selected.robotRequests)} />
                        <Stat label={c.labels.scanners} value={number(selected.scannerRequests)} />
                        <Stat label={c.labels.unknown} value={number(selected.unknownRequests)} />
                        <Stat label={c.labels.api} value={number(selected.apiCalls)} />
                        <Stat label={c.labels.probes} value={number(selected.probes)} />
                        <Stat label={c.labels.errors4xx} value={number(selected.errors4xx)} />
                        <Stat label={c.labels.errors5xx} value={number(selected.errors5xx)} />
                        <Stat label={c.labels.bytes} value={formatBytes(selected.bytes)} />
                        <Stat label={c.labels.ownPolls} value={number(selected.ownPolls)} />
                      </div>
                    )}
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                      <CountTable title={c.details.pages} rows={derived.tables.pages} countLabel={c.count} extraLabel={c.people} empty={c.none} number={number} />
                      <CountTable title={c.details.entries} rows={derived.tables.entries} countLabel={c.count} empty={c.none} number={number} />
                      <CountTable title={c.details.referrers} rows={derived.tables.referrers} countLabel={c.count} extraLabel={c.people} empty={c.none} number={number} />
                      <CountTable title={c.details.clients} rows={derived.tables.clients} countLabel={c.count} empty={c.none} number={number} label={(key) => c.clients[key as AccessClient] ?? key} />
                      <CountTable title={c.details.kinds} rows={derived.tables.kinds} countLabel={c.count} extraLabel={c.people} empty={c.none} number={number} label={(key) => c.kinds[key as AccessKind] ?? key} />
                      <CountTable title={c.details.statuses} rows={derived.tables.statuses} countLabel={c.count} extraLabel={c.people} empty={c.none} number={number} />
                      <CountTable title={c.details.methods} rows={derived.tables.methods} countLabel={c.count} extraLabel={c.people} empty={c.none} number={number} />
                      <CountTable title={c.details.browsers} rows={derived.tables.browsers} countLabel={c.count} empty={c.none} number={number} />
                      <CountTable title={c.details.systems} rows={derived.tables.systems} countLabel={c.count} empty={c.none} number={number} />
                      <CountTable title={c.details.devices} rows={derived.tables.devices} countLabel={c.count} empty={c.none} number={number} />
                      <CountTable title={c.details.languages} rows={derived.tables.languages} countLabel={c.count} empty={c.none} number={number} />
                      <CountTable title={c.details.ips} rows={derived.tables.ips} countLabel={c.count} extraLabel={c.people} empty={c.none} number={number} />
                      <CountTable title={c.details.probes} rows={derived.tables.probes} countLabel={c.count} empty={c.none} number={number} />
                      <CountTable title={c.details.robots} rows={derived.tables.robots} countLabel={c.count} empty={c.none} number={number} />
                    </div>
                  </section>

                  {/* ── Visitors ──────────────────────────────────────────── */}
                  <section className="mt-12" data-testid="visits-visitors">
                    <h2 className="mb-1 text-2xl font-bold text-[#f0f0f0]">{c.visitors.title}</h2>
                    <p className="mb-3 max-w-4xl text-sm text-[#888]">{c.visitors.note}</p>
                    <div className={`${card} overflow-x-auto`}>
                      {report.visitors.length === 0 ? <p className="text-sm text-[#888]">{c.none}</p> : (
                        <table className="w-full text-left text-xs">
                          <thead className="text-[#888]">
                            <tr>
                              <th className={th}>{c.visitors.last}</th>
                              <th className={th}>{c.visitors.first}</th>
                              <th className={th}>{c.hits.ip}</th>
                              <th className={th}>{c.hits.who}</th>
                              <th className={th}>{c.visitors.browser}</th>
                              <th className={th}>{c.visitors.system}</th>
                              <th className={th}>{c.visitors.device}</th>
                              <th className={thRight}>{c.labels.requests}</th>
                              <th className={thRight}>{c.labels.pageOpens}</th>
                              <th className={thRight}>{c.labels.api}</th>
                              <th className={thRight}>{c.labels.probes}</th>
                              <th className={thRight}>{c.labels.bytes}</th>
                              <th className={th}>{c.visitors.lang}</th>
                              <th className={th}>{c.visitors.entry}</th>
                              <th className={th}>{c.visitors.from}</th>
                              <th className={th}>{c.visitors.pages}</th>
                            </tr>
                          </thead>
                          <tbody className="text-[#ddd]">
                            {report.visitors.slice(0, VISITOR_ROWS).map((visitor) => (
                              <tr key={`${visitor.ip}-${visitor.a}`} className="border-t border-[#1c1c1c] align-top" title={report.agents[visitor.a] ?? ''}>
                                <td className={`${td} font-mono text-[#aaa]`}>{clock(visitor.last)}</td>
                                <td className={`${td} font-mono text-[#aaa]`}>{clock(visitor.first)}</td>
                                <td className={`${td} font-mono`}>
                                  <button type="button" className="underline decoration-[#444]" onClick={() => filterBy(visitor.ip)}>{visitor.ip}</button>
                                </td>
                                <td className={`${td} ${CLIENT_COLOR[visitor.client]}`}>{c.clients[visitor.client]}</td>
                                <td className={td}>{visitor.browser}</td>
                                <td className={td}>{visitor.os}</td>
                                <td className={td}>{visitor.device}</td>
                                <td className={`${tdRight} font-semibold`}>{number(visitor.requests)}</td>
                                <td className={tdRight}>{number(visitor.pageOpens)}</td>
                                <td className={tdRight}>{number(visitor.apiCalls)}</td>
                                <td className={tdRight}>{number(visitor.probes)}</td>
                                <td className={tdRight}>{formatBytes(visitor.bytes)}</td>
                                <td className={td}>{visitor.lang || '—'}</td>
                                <td className="max-w-[16rem] break-all py-1 pr-3 font-mono">{visitor.entry}</td>
                                <td className="max-w-[14rem] break-all py-1 pr-3 font-mono text-[#aaa]">{visitor.from || c.visitors.direct}</td>
                                <td className="max-w-[22rem] break-all py-1 font-mono text-[#aaa]">{visitor.pages.join('  ') || '—'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                      {report.visitors.length > VISITOR_ROWS && (
                        <p className="mt-2 text-xs text-[#777]">{c.visitors.showing(VISITOR_ROWS, report.visitors.length)}</p>
                      )}
                    </div>
                  </section>

                  {/* ── Every request ─────────────────────────────────────── */}
                  <section className="mt-12" id="visits-requests" data-testid="visits-requests">
                    <h2 className="mb-3 text-2xl font-bold text-[#f0f0f0]">{c.hits.title} · {dayLabel(report.day)}</h2>
                    {report.hitsOmitted > 0 && <p className="mb-3 text-sm text-[#e6c36a]">{c.period.omitted(report.hitsOmitted)}</p>}
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <input
                        type="search"
                        className={`${select} w-80 max-w-full`}
                        value={text}
                        placeholder={c.hits.search}
                        aria-label={c.hits.search}
                        data-testid="visits-search"
                        onChange={(event) => { setText(event.target.value); setPage(0); }}
                      />
                      <select className={select} value={client} aria-label={c.hits.who} data-testid="visits-filter-client" onChange={(event) => { setClient(event.target.value as AccessClient | 'all'); setPage(0); }}>
                        <option value="all">{c.hits.who}: {c.all}</option>
                        {CLIENTS.map((value) => <option key={value} value={value}>{c.clients[value]}</option>)}
                      </select>
                      <select className={select} value={kind} aria-label={c.hits.kind} onChange={(event) => { setKind(event.target.value as AccessKind | 'all'); setPage(0); }}>
                        <option value="all">{c.hits.kind}: {c.all}</option>
                        {KINDS.map((value) => <option key={value} value={value}>{c.kinds[value]}</option>)}
                      </select>
                      <select className={select} value={status} aria-label={c.hits.status} onChange={(event) => { setStatus(event.target.value); setPage(0); }}>
                        <option value="all">{c.hits.status}: {c.all}</option>
                        {['2', '3', '4', '5'].map((value) => <option key={value} value={value}>{value}xx</option>)}
                      </select>
                      <button type="button" className="xaiht-btn xaiht-btn-outline" onClick={downloadCsv} disabled={filtered.length === 0}>{c.hits.csv}</button>
                    </div>
                    <div className="mb-2 flex flex-wrap items-center gap-3 text-sm text-[#888]">
                      <span data-testid="visits-request-count">
                        {filtered.length === 0 ? c.none : c.hits.showing(current * PAGE_SIZE + 1, current * PAGE_SIZE + shown.length, filtered.length)}
                      </span>
                      <button type="button" className="underline disabled:opacity-40" disabled={current === 0} onClick={() => setPage(current - 1)}>{c.hits.newer}</button>
                      <button type="button" className="underline disabled:opacity-40" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>{c.hits.older}</button>
                      <span>{c.hits.expand}</span>
                    </div>
                    <div className={`${card} overflow-x-auto`}>
                      {shown.length > 0 && (
                        <table className="w-full text-left text-xs" data-testid="visits-request-table">
                          {hitHead}
                          <tbody>{shown.map((hit, index) => hitRow(hit, `hit-${current}-${index}-${hit.t}`, true))}</tbody>
                        </table>
                      )}
                    </div>
                  </section>
                </div>
              )}

              <VisitsGoogle
                c={c}
                stamp={stamp}
                realtime={realtime.data}
                realtimeError={realtime.error?.message ?? ''}
                reports={reports.data}
                reportsError={reports.error?.message ?? ''}
                reportsLoading={reports.isFetching}
                range={range}
                onRange={setRange}
              />

              {/* ── Where the data comes from ─────────────────────────────── */}
              <section className="mt-12" data-testid="visits-sources">
                <h2 className="mb-3 text-2xl font-bold text-[#f0f0f0]">{c.sources.title}</h2>
                <div className="grid gap-4 xl:grid-cols-2">
                  <section className={`${card} overflow-x-auto`}>
                    <h3 className="mb-2 font-semibold text-[#f0f0f0]">{c.sources.logTitle}</h3>
                    <p className="mb-3 text-sm text-[#999]" style={{ lineHeight: 1.6 }}>{c.sources.logText}</p>
                    {report && (
                      <>
                        <dl className="mb-3 grid gap-x-6 gap-y-1 text-xs md:grid-cols-[max-content_1fr]">
                          <dt className="text-[#777]">{c.sources.directory}</dt><dd className="break-all font-mono text-[#ccc]">{report.source.directory}</dd>
                          <dt className="text-[#777]">{c.sources.format}</dt><dd className="break-all font-mono text-[#ccc]">{report.source.format}</dd>
                          <dt className="text-[#777]">{c.sources.zone}</dt><dd className="font-mono text-[#ccc]">{report.timeZone}</dd>
                          <dt className="text-[#777]">{c.sources.kept}</dt><dd className="text-[#ccc]">{c.sources.keptValue}</dd>
                          <dt className="text-[#777]">{c.sources.unparsed}</dt><dd className="font-mono text-[#ccc]">{number(report.source.unparsedLines)}</dd>
                        </dl>
                        <h4 className="mb-1 text-sm text-[#aaa]">{c.sources.files}</h4>
                        <table className="w-full text-left text-xs" data-testid="visits-files">
                          <thead className="text-[#888]">
                            <tr>
                              <th className={th}>{c.sources.file}</th>
                              <th className={thRight}>{c.sources.size}</th>
                              <th className={thRight}>{c.sources.lines}</th>
                              <th className={th}>{c.sources.modified}</th>
                            </tr>
                          </thead>
                          <tbody className="text-[#ddd]">
                            {report.source.files.map((file) => (
                              <tr key={file.name} className="border-t border-[#1c1c1c]">
                                <td className={`${td} font-mono`}>{file.name}</td>
                                <td className={tdRight}>{formatBytes(file.bytes)}</td>
                                <td className={tdRight}>{number(file.lines)}</td>
                                <td className={`${td} text-[#aaa]`}>{stamp(file.modified)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </>
                    )}
                    <p className="mt-3 text-sm text-[#888]" style={{ lineHeight: 1.6 }}>{c.sources.ipNote}</p>
                    <p className="mt-2 text-sm text-[#888]" style={{ lineHeight: 1.6 }}>{c.sources.pathNote}</p>
                  </section>

                  <section className={`${card} overflow-x-auto`}>
                    <h3 className="mb-2 font-semibold text-[#f0f0f0]">{c.sources.entryTitle}</h3>
                    <table className="mb-4 w-full text-left text-xs">
                      <thead className="text-[#888]">
                        <tr><th className={th}>{c.sources.entryCall}</th><th className="py-1 font-normal">{c.sources.entryDoes}</th></tr>
                      </thead>
                      <tbody className="text-[#ccc]">
                        <tr className="border-t border-[#1c1c1c] align-top">
                          <td className={`${td} font-mono`}>GET /api/trpc/analytics.accesses</td>
                          <td className="break-all py-1">{c.sources.entryLog(report?.source.directory ?? '/var/log/nginx')}</td>
                        </tr>
                        <tr className="border-t border-[#1c1c1c] align-top">
                          <td className={`${td} font-mono`}>GET /api/trpc/analytics.googleRealtime</td>
                          <td className="break-all py-1 font-mono">
                            POST {realtime.data?.api ?? '…'}/properties/{realtime.data?.propertyId || '…'}:runRealtimeReport · {realtime.data?.tables.length ?? 0} {c.sources.tablesWord}
                          </td>
                        </tr>
                        <tr className="border-t border-[#1c1c1c] align-top">
                          <td className={`${td} font-mono`}>GET /api/trpc/analytics.googleReports</td>
                          <td className="break-all py-1 font-mono">
                            POST {reports.data?.api ?? '…'}/properties/{reports.data?.propertyId || '…'}:runReport · {reports.data?.tables.length ?? 0} {c.sources.tablesWord}
                          </td>
                        </tr>
                        <tr className="border-t border-[#1c1c1c] align-top">
                          <td className={`${td} font-mono`}>GET /api/trpc/analytics.downloads</td>
                          <td className="break-all py-1 font-mono">GET https://api.github.com/repos/…/releases</td>
                        </tr>
                      </tbody>
                    </table>
                    <h3 className="mb-2 font-semibold text-[#f0f0f0]">{c.sources.accessTitle}</h3>
                    <p className="mb-4 text-sm text-[#999]" style={{ lineHeight: 1.6 }}>{c.sources.accessText}</p>
                    <h3 className="mb-2 font-semibold text-[#f0f0f0]">{c.sources.gaTitle}</h3>
                    <p className="mb-4 text-sm text-[#999]" style={{ lineHeight: 1.6 }}>{c.sources.gaText}</p>
                    <h3 className="mb-2 font-semibold text-[#f0f0f0]">{c.sources.ghTitle}</h3>
                    <p className="text-sm text-[#999]" style={{ lineHeight: 1.6 }}>{c.sources.ghText}</p>
                  </section>

                  <section className={card}>
                    <h3 className="mb-2 font-semibold text-[#f0f0f0]">{c.meaning.title}</h3>
                    <dl className="grid gap-x-6 gap-y-2 text-sm md:grid-cols-[max-content_1fr]">
                      {c.meaning.items.map(([name, meaning]) => [
                        <dt key={name} className="text-[#c9a96e]">{name}</dt>,
                        <dd key={`${name}-meaning`} className="text-[#999]">{meaning}</dd>,
                      ])}
                    </dl>
                  </section>

                  <section className={card}>
                    <h3 className="mb-2 font-semibold text-[#f0f0f0]">{c.sources.rulesTitle}</h3>
                    <dl className="grid gap-x-6 gap-y-2 text-sm md:grid-cols-[max-content_1fr]">
                      {c.sources.rules.map(([name, rule]) => [
                        <dt key={name} className="text-[#c9a96e]">{name}</dt>,
                        <dd key={`${name}-rule`} className="text-[#999]">{rule}</dd>,
                      ])}
                    </dl>
                  </section>
                </div>
              </section>
            </>
          )}
        </main>
      )}
    </div>
  );
}
