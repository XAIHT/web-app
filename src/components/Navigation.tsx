import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Github, Menu, X } from 'lucide-react';
import Link from '@/components/LocalizedLink';
import { sitePageFor } from '@/i18n/page-meta';
import { useAuth } from '@/hooks/useAuth';
import { useEdition, useLanguage, useT } from '@/i18n/context';
import LanguageSwitch from '@/components/LanguageSwitch';
import TutorMoon from '@/components/TutorMoon';
import { tutorCopy } from '@/i18n/tutor';
import './Navigation.css';
import { tlachihuaniRelease } from '@/lib/tlachihuani-release';

interface NavigationProps {
  dark?: boolean;
}

export default function Navigation({ dark = false }: NavigationProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const page = sitePageFor(location.pathname);
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const t = useT();
  const { lang } = useLanguage();
  const edition = useEdition();
  const isHome = page === '/';
  const isTlamatini = page === '/tlamatini';
  const isTlachihuani = page === '/tlachihuani';
  const repositoryUrl = isTlachihuani ? tlachihuaniRelease.repoUrl : edition.repoUrl;
  const repositoryName = isTlachihuani ? 'Tlachihuani' : edition.repository;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const links = isTlamatini ? [
    { label: t.nav.overview, href: '#overview' },
    { label: t.nav.features, href: '#features' },
    { label: t.nav.installation, href: '#installation' },
    { label: t.nav.agents, href: '#agents' },
  ] : isHome ? [
    { label: t.nav.overview, href: '#overview' },
    { label: t.nav.architecture, href: '#architecture' },
    { label: t.nav.agents, href: '#agents' },
    { label: t.nav.tools, href: '#tools' },
  ] : [];

  function closeMenu() { setMenuOpen(false); }
  const pageLinks = (
    <>
      {!isHome && !isTlamatini && <Link to="/" onClick={closeMenu} className="nav-link">{t.nav.home}</Link>}
      {links.map(link => <a key={link.href} href={link.href} className="nav-link" onClick={event => {
        closeMenu();
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate(`${location.pathname}${location.search}${link.href}`, { preventScrollReset: true });
      }}>{link.label}</a>)}
      <Link to="/launch" onClick={closeMenu} className={`nav-link ${page === '/launch' ? 'active' : ''}`}>
        {lang === 'es' ? 'Lanzamiento' : 'Launch'}
      </Link>
      <Link to="/tlamatini" onClick={closeMenu} className={`nav-link ${isTlamatini ? 'active' : ''}`}>{t.nav.tlamatini}</Link>
      <Link to="/tlachihuani" onClick={closeMenu} className={`nav-link ${isTlachihuani ? 'active' : ''}`} aria-current={isTlachihuani ? 'page' : undefined}>Tlachihuani</Link>
      {isAuthenticated && <Link to="/tlamatini-rc" onClick={closeMenu}
        className={`nav-link ${page === '/tlamatini-rc' ? 'active' : ''}`}>{t.nav.remote}</Link>}
      {user?.isOwner && <Link to="/visits" onClick={closeMenu}
        className={`nav-link ${page === '/visits' ? 'active' : ''}`}>{t.nav.visits}</Link>}
    </>
  );
  const account = isAuthenticated && user ? (
    <button onClick={() => { closeMenu(); logout(); }} className="nav-link">{t.nav.logout}</button>
  ) : <Link to="/login" onClick={closeMenu} className="nav-link">{t.nav.login}</Link>;

  return (
    <nav className="site-navigation" aria-label={t.edition.navigation} data-solid={scrolled || dark}
      onKeyDown={event => {
        if (event.key === 'Escape' && menuOpen) {
          closeMenu();
          menuButton.current?.focus();
        }
      }}>
      <div className="site-navigation-row">
        <Link to="/" className="site-brand" onClick={closeMenu} aria-label={`XAIHT · ${t.nav.home}`}>
          <img src="/images/campaign/xaiht-wordmark.svg" alt="XAIHT" />
        </Link>
        <div className="site-navigation-links">{pageLinks}</div>
        <div className="site-navigation-actions">
          {isAuthenticated && <Link to="/guide" onClick={closeMenu} className="site-guide" data-testid="nav-guide"
            aria-label={`${tutorCopy[lang].open} · ${tutorCopy[lang].title}`}
            aria-current={page === '/guide' ? 'page' : undefined}>
            <TutorMoon lit={0.62} size={22} /><span>{tutorCopy[lang].open}</span>
          </Link>}
          <LanguageSwitch />
          <a href={repositoryUrl} target="_blank" rel="noopener noreferrer" className="site-github"
            aria-label={`GitHub · ${repositoryName}`} title={`XAIHT / ${repositoryName}`}>
            <Github size={18} aria-hidden="true" /><span>GitHub</span>
          </a>
          <div className="site-account">{account}</div>
          <button ref={menuButton} className="site-menu-button" type="button" aria-expanded={menuOpen}
            aria-controls="site-mobile-menu" aria-label={menuOpen ? t.edition.closeMenu : t.edition.openMenu}
            onClick={() => setMenuOpen(open => !open)}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {menuOpen && <div id="site-mobile-menu" className="site-mobile-menu">
        <div className="site-mobile-links">{pageLinks}</div>
        <div className="site-mobile-product">
          <span>{isTlachihuani ? `Tlachihuani · v${tlachihuaniRelease.version}` : `${edition.label} · ${edition.tag}`}</span>
          <a href={repositoryUrl} target="_blank" rel="noopener noreferrer" onClick={closeMenu}>
            <Github size={17} aria-hidden="true" />{repositoryName}
          </a>
          {account}
        </div>
      </div>}
    </nav>
  );
}
