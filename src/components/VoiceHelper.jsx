import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useVoice } from '../voice/VoiceContext.jsx';
import { CHIPS } from '../voice/intents.js';

const Icon = ({ d }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
export const MIC = 'M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 11a7 7 0 0 1-14 0M12 18v4';
export const SPEAKER = 'M11 5 6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13';

export default function VoiceHelper() {
  const { t } = useTranslation();
  const v = useVoice();
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button type="button" className="fab" onClick={() => setOpen(true)} aria-label={t('voice.help')}>
        <Icon d={MIC} /> <span>{t('voice.help')}</span>
        {v.speaking && <span className="fab__dot" aria-hidden="true" />}
      </button>
    );
  }

  return (
    <div className="vpanel" role="dialog" aria-label={t('voice.title')}>
      <div className="vpanel__head">
        <h2 className="vpanel__title">{t('voice.title')}</h2>
        <button type="button" className="vpanel__close" onClick={() => { v.stopAll(); setOpen(false); }}>{t('voice.close')}</button>
      </div>

      <div className="vpanel__caption" aria-live="polite">
        {v.caption?.question && <p className="vpanel__q">{t('voice.youAsked', { q: v.caption.question })}</p>}
        <p>{v.caption?.text || (v.listening ? t('voice.listening') : t('voice.hint'))}</p>
      </div>
      <div className="vpanel__actions">
        {v.canListen ? (
          <button type="button" className={`btn btn--primary vmic${v.listening ? ' vmic--on' : ''}`} onClick={v.listen} disabled={v.listening}>
            <Icon d={MIC} /> {v.listening ? t('voice.listening') : t('voice.ask')}
          </button>
        ) : <p className="vpanel__note">{t('voice.micUnsupported')}</p>}
        {(v.speaking || v.tourOn) && <button type="button" className="btn btn--ghost" onClick={v.stopAll}>{t('voice.stop')}</button>}
      </div>

      {v.noVoice && <p className="vpanel__note">{t('voice.noVoice')}</p>}

      <p className="vpanel__label">{t('voice.chipsTitle')}</p>
      <div className="chips">
        {CHIPS.map((c) => (
          <button type="button" key={c} className="chip" onClick={() => v.answer(c, t(`voice.q.${c}`))}>{t(`voice.q.${c}`)}</button>
        ))}
      </div>

    </div>
  );
}
