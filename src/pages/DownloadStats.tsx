// Completed downloads counted by GitHub, for site administrators — XAIHT.
import { Link } from 'react-router';
import Navigation from '@/components/Navigation';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/i18n/context';
import { localizePath } from '@/i18n/editions';
import { trpc } from '@/lib/trpc';

const card = 'rounded-lg border border-[#222] bg-[#111] p-6';

const copy = {
  en: {
    title: 'Downloads',
    intro: 'Completed downloads of every published release file, as counted by GitHub.',
    note: 'GitHub counts every download of a release file, from this site or from anywhere else, including repeated downloads by the same person. It cannot tell a finished download from a cancelled one, and it does not count the automatic "Source code" archives. Visits and download clicks (tries) are in Google Analytics.',
    analytics: 'Open Google Analytics',
    visits: 'All visits',
    loading: 'Reading GitHub…',
    forbidden: 'This page is only for site administrators.',
    failed: 'GitHub could not be read.',
    retry: 'Retry',
    refresh: 'Refresh',
    updated: 'Read from GitHub at',
    stale: 'GitHub did not answer the last time, so some numbers are older:',
    total: 'Total downloads',
    latest: 'Latest release',
    none: 'No published releases yet.',
    release: 'Release',
    published: 'Published',
    files: 'Files',
    downloads: 'Downloads',
    prerelease: 'pre-release',
    editions: { English: 'English', Spanish: 'Spanish', Companion: 'Companion' } as Record<string, string>,
  },
  es: {
    title: 'Descargas',
    intro: 'Descargas completas de cada archivo de las versiones publicadas, según el conteo de GitHub.',
    note: 'GitHub cuenta cada descarga de un archivo de versión, desde este sitio o desde cualquier otro lugar, incluidas las descargas repetidas de una misma persona. No distingue una descarga terminada de una cancelada y no cuenta los archivos automáticos "Source code". Las visitas y los clics de descarga (intentos) están en Google Analytics.',
    analytics: 'Abrir Google Analytics',
    visits: 'Todas las visitas',
    loading: 'Leyendo GitHub…',
    forbidden: 'Esta página es solo para los administradores del sitio.',
    failed: 'No se pudo leer GitHub.',
    retry: 'Reintentar',
    refresh: 'Actualizar',
    updated: 'Leído de GitHub a las',
    stale: 'GitHub no respondió la última vez, así que algunos números son anteriores:',
    total: 'Descargas totales',
    latest: 'Versión más reciente',
    none: 'Todavía no hay versiones publicadas.',
    release: 'Versión',
    published: 'Publicada',
    files: 'Archivos',
    downloads: 'Descargas',
    prerelease: 'preliminar',
    editions: { English: 'Inglés', Spanish: 'Español', Companion: 'Complemento' } as Record<string, string>,
  },
};

function errorCode(error: unknown): string {
  if (!error || typeof error !== 'object' || !('data' in error)) return '';
  const data = (error as { data?: unknown }).data;
  if (!data || typeof data !== 'object' || !('code' in data)) return '';
  const code = (data as { code?: unknown }).code;
  return typeof code === 'string' ? code : '';
}

export default function DownloadStats() {
  const { isAuthenticated, isLoading } = useAuth({ redirectOnUnauthenticated: true });
  const { lang } = useLanguage();
  const c = copy[lang];
  const locale = lang === 'es' ? 'es-MX' : 'en-US';
  const stats = trpc.analytics.downloads.useQuery(undefined, {
    enabled: isAuthenticated,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const number = (value: number) => value.toLocaleString(locale);
  const when = (value: string | null) => (value ? new Date(value).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' }) : '—');
  const day = (value: string | null) => (value ? new Date(value).toLocaleDateString(locale, { dateStyle: 'medium' }) : '—');
  const forbidden = errorCode(stats.error) === 'FORBIDDEN';

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navigation />
      {!isLoading && isAuthenticated && (
        <main className="mx-auto max-w-6xl px-6 pb-16 pt-28" data-testid="download-stats-page">
          <h1 className="mb-2 font-extrabold text-[#f0f0f0]" style={{ fontSize: 'clamp(2rem, 5vw, 3rem)' }}>{c.title}</h1>
          <p className="mb-3 max-w-3xl text-[#999]">{c.intro}</p>
          <p className="mb-6 max-w-3xl text-sm text-[#888]" style={{ lineHeight: 1.6 }}>{c.note}</p>
          <div className="mb-8 flex flex-wrap items-center gap-3">
            <Link to={localizePath('/visits', lang)} className="xaiht-btn xaiht-btn-outline">{c.visits}</Link>
            <a href="https://analytics.google.com/" target="_blank" rel="noopener noreferrer" className="xaiht-btn xaiht-btn-outline">{c.analytics}</a>
            {stats.data && (
              <button type="button" className="xaiht-btn xaiht-btn-outline" onClick={() => void stats.refetch()} disabled={stats.isFetching}>{c.refresh}</button>
            )}
          </div>

          {stats.isPending && !stats.error && <p role="status" className="text-[#aaa]">{c.loading}</p>}
          {forbidden && <p role="alert" className="text-[#ddd]" data-testid="download-stats-forbidden">{c.forbidden}</p>}
          {stats.error && !forbidden && (
            <p role="alert" className="text-[#ddd]">
              {c.failed} {stats.error.message}{' '}
              <button type="button" className="underline" onClick={() => void stats.refetch()}>{c.retry}</button>
            </p>
          )}

          {stats.data && (
            <>
              <p className="mb-2 text-sm text-[#777]">{c.updated} {when(stats.data.fetchedAt)}</p>
              {stats.data.stale && (
                <div role="status" className="mb-4 text-sm text-[#e6c36a]">
                  <p>{c.stale}</p>
                  <ul className="list-disc pl-5">
                    {stats.data.repositories.filter((repo) => repo.error).map((repo) => (
                      <li key={repo.repository}>{repo.repository}: {repo.error}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="grid gap-6 md:grid-cols-3">
                {stats.data.repositories.map((repo) => (
                  <section key={repo.repository} className={card} data-testid="download-stats-card">
                    <h2 className="font-semibold text-[#f0f0f0]">
                      <a href={repo.url} target="_blank" rel="noopener noreferrer" className="hover:underline">{repo.product}</a>
                      <span className="ml-2 text-sm font-normal text-[#888]">{c.editions[repo.edition] ?? repo.edition}</span>
                    </h2>
                    <p className="mt-4 text-sm text-[#888]">{c.total}</p>
                    <p className="font-extrabold text-[#c9a96e]" style={{ fontSize: '2.25rem', lineHeight: 1.1 }}>{number(repo.totalDownloads)}</p>
                    <p className="mt-4 text-sm text-[#888]">{c.latest}</p>
                    {repo.latest ? (
                      <p className="text-[#ddd]">
                        <a href={repo.latest.url} target="_blank" rel="noopener noreferrer" className="hover:underline">{repo.latest.tag}</a>
                        {' · '}{number(repo.latest.downloads)} {c.downloads.toLowerCase()}
                      </p>
                    ) : <p className="text-[#888]">{c.none}</p>}
                  </section>
                ))}
              </div>

              {stats.data.repositories.filter((repo) => repo.releases.length > 0).map((repo) => (
                <section key={repo.repository} className={`${card} mt-8 overflow-x-auto`}>
                  <h2 className="mb-4 font-semibold text-[#f0f0f0]">{repo.product} · {c.editions[repo.edition] ?? repo.edition}</h2>
                  <table className="w-full text-left text-sm">
                    <thead className="text-[#888]">
                      <tr>
                        <th className="py-2 pr-4 font-normal">{c.release}</th>
                        <th className="py-2 pr-4 font-normal">{c.published}</th>
                        <th className="py-2 pr-4 font-normal">{c.files}</th>
                        <th className="py-2 text-right font-normal">{c.downloads}</th>
                      </tr>
                    </thead>
                    <tbody className="text-[#ddd]">
                      {repo.releases.map((release) => (
                        <tr key={release.tag} className="border-t border-[#222] align-top">
                          <td className="py-2 pr-4">
                            <a href={release.url} target="_blank" rel="noopener noreferrer" className="hover:underline">{release.tag}</a>
                            {release.prerelease && <span className="ml-2 text-xs text-[#888]">{c.prerelease}</span>}
                          </td>
                          <td className="py-2 pr-4 whitespace-nowrap">{day(release.publishedAt)}</td>
                          <td className="py-2 pr-4 text-[#999]">
                            {release.assets.length === 0 ? '—' : release.assets.map((asset) => (
                              <div key={asset.name}>{asset.name} · {number(asset.downloads)}</div>
                            ))}
                          </td>
                          <td className="py-2 text-right font-semibold">{number(release.downloads)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              ))}
            </>
          )}
        </main>
      )}
    </div>
  );
}
