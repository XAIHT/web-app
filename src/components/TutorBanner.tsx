// Phone tutor — Angela López Mendoza · XAIHT
// The way into the tutor. Only a signed-in person sees it.
import Link from '@/components/LocalizedLink';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/i18n/context';
import { tutorCopy } from '@/i18n/tutor';
import TutorMoon from './TutorMoon';
import '@/pages/Guide.css';

export default function TutorBanner() {
  const { isAuthenticated } = useAuth();
  const { lang } = useLanguage();
  const c = tutorCopy[lang];
  if (!isAuthenticated) return null;
  return <Link to="/guide" className="tutor-banner" data-testid="tutor-banner">
    <TutorMoon lit={0.62} size={64} />
    <span className="tutor-banner-text"><b>{c.title}</b><span>{c.banner}</span></span>
    <span className="tutor-go">{c.open}</span>
  </Link>;
}
