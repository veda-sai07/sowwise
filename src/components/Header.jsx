import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './LanguageSwitcher.jsx';
import Logo from './Logo.jsx';

export default function Header() {
  const { t } = useTranslation();
  return (
    <header className="header">
      <div className="header__brand">
        <Logo size={40} />
        <div>
          <p className="header__name">{t('app.name')}</p>
          <p className="header__tagline">{t('app.tagline')}</p>
        </div>
      </div>
      <LanguageSwitcher />
    </header>
  );
}
