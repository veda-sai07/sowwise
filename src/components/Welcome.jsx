import { useTranslation } from 'react-i18next';
import Logo from './Logo.jsx';
import CropIcon from './CropIcon.jsx';
import { CROPS } from '../data/options.js';
import { useVoice } from '../voice/VoiceContext.jsx';

export default function Welcome({ onStart }) {
  const { t } = useTranslation();
  const voice = useVoice();
  return (
    <section className="welcome">
      <div className="welcome__text">
      <div className="hero">
        <Logo size={72} />
        <p className="hero__name">{t('app.name')}</p>
        <p className="hero__tagline">{t('app.tagline')}</p>
      </div>
      <h1 className="welcome__title">{t('welcome.title')}</h1>
      <p className="welcome__body">{t('welcome.body')}</p>
      <ul className="points">
        {['p1', 'p2', 'p3'].map((k) => (
          <li key={k}>{t(`welcome.${k}`)}</li>
        ))}
      </ul>
      <div className="strip" aria-hidden="true">
        {CROPS.map((c) => <CropIcon key={c} crop={c} size={36} />)}
      </div>

      {!voice.tourDone && !voice.tourOn && (
        <div className="tour">
          <p className="tour__title">{t('voice.tourTitle')}</p>
          <p>{t('voice.tourBody')}</p>
          <div className="tour__actions">
            <button type="button" className="btn btn--primary" onClick={voice.startTour}>{t('voice.tourStart')}</button>
            <button type="button" className="btn btn--ghost" onClick={voice.skipTour}>{t('voice.tourSkip')}</button>
          </div>
        </div>
      )}

      </div>
      <div className="welcome__side">
      <figure className="bars" aria-label={t('welcome.chartNote')}>
        <div className="bars__row">
          <div className="bars__col">
            <div className="bars__bar bars__bar--high" />
            <span className="bars__label">{t('welcome.chartSowing')}</span>
          </div>
          <div className="bars__col">
            <div className="bars__bar bars__bar--low" />
            <span className="bars__label">{t('welcome.chartHarvest')}</span>
          </div>
        </div>
        <figcaption className="bars__note">{t('welcome.chartNote')}</figcaption>
      </figure>

      <button type="button" className="btn btn--primary" onClick={onStart}>
        {t('welcome.start')}
      </button>
      </div>
    </section>
  );
}
