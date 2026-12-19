import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useVoice } from '../voice/VoiceContext.jsx';
import RiskMeter from './RiskMeter.jsx';
import CropIcon from './CropIcon.jsx';
import { SPEAKER } from './VoiceHelper.jsx';

const post = (url, body) =>
  fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  });

function Badge({ level }) {
  const { t } = useTranslation();
  return <span className={`badge badge--${level}`}>{t(`risk.level.${level}`)}</span>;
}

function PriceChart({ history, worstYear }) {
  const { t } = useTranslation();
  const max = Math.max(...history.map((h) => h.price));
  const k = (p) => String(Math.round(p / 100) / 10);
  return (
    <div className="card">
      <h2 className="card__title">{t('chart.prices')}</h2>
      <div className="pchart">
        {history.map((h) => (
          <div className="pchart__col" key={h.year}>
            <span className="pchart__val">{k(h.price)}</span>
            <div className={`pchart__bar${h.year === worstYear ? ' pchart__bar--bad' : ''}`} style={{ height: `${(h.price / max) * 110}px` }} />
            <span className="pchart__year">{String(h.year).slice(2)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Neighbours({ rows, chosen }) {
  const { t } = useTranslation();
  const top = Math.max(...rows.flatMap((r) => [r.share, r.normal_share])) * 1.1;
  const pct = (x) => Math.round(x * 100);
  return (
    <div className="card">
      <h2 className="card__title">{t('chart.plans')}</h2>
      {rows.map((r) => (
        <div className="hbar" key={r.crop}>
          <div className="hbar__head">
            <span className={r.crop === chosen ? 'hbar__name hbar__name--chosen' : 'hbar__name'}><CropIcon crop={r.crop} size={22} /> {t(`crops.${r.crop}`)}</span>
            <span className="hbar__num">{pct(r.share)}% <span className="hbar__usual">· {t('chart.usual', { normal: pct(r.normal_share) })}</span></span>
          </div>
          <div className="hbar__track">
            <div className={`hbar__fill${r.share > r.normal_share * 1.3 ? ' hbar__fill--over' : ''}`} style={{ width: `${(r.share / top) * 100}%` }} />
            <div className="hbar__mark" style={{ left: `${(r.normal_share / top) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Result({ farm, onEdit }) {
  const { t } = useTranslation();
  const voice = useVoice();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [shared, setShared] = useState(false);
  const fmt = new Intl.NumberFormat('en-IN');
  const body = { district: farm.district, crop: farm.crop, acres: Number(farm.acres), cost: Number(farm.cost) };

  const load = useCallback(
    (own) => {
      setError(false);
      post('/api/risk', { ...body, own_in_db: own }).then(setData).catch(() => setError(true));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [farm]
  );
  useEffect(() => { setData(null); setShared(false); load(false); }, [load]);

  const { setResultInfo } = voice;
  useEffect(() => {
    setResultInfo(data ? { alternatives: data.alternatives.map((a) => a.crop) } : null);
    return () => setResultInfo(null);
  }, [data, setResultInfo]);

  function listenToResult() {
    const c = data.components;
    const parts = [
      `${t(`crops.${data.crop}`)}. ${t(`risk.level.${data.level}`)}.`,
      t(`risk.summary.${data.level}`),
      t('explain.price', { drop: c.price.worst_drop_pct }),
      data.current.above_pct >= 15 ? t('explain.current', { pct: data.current.above_pct }) : '',
      t('explain.supply', { share: c.supply.share_pct, normal: c.supply.normal_pct }),
      t('explain.cost', { income: fmt.format(c.cost.income_low), cost: fmt.format(c.cost.cost) }),
      data.alternatives.length
        ? t('voice.a.alternatives', { list: data.alternatives.map((a) => t(`crops.${a.crop}`)).join(', ') })
        : t('alt.none'),
    ];
    voice.speak(parts.filter(Boolean).join(' '));
  }

  async function share() {
    try {
      await post('/api/plans', { district: body.district, crop: body.crop, acres: body.acres });
      setShared(true);
      load(true);
    } catch { setError(true); }
  }
  async function reset() {
    try { await post('/api/plans/reset', {}); setShared(false); load(false); } catch { setError(true); }
  }

  if (error) {
    return (
      <section className="result">
        <p className="placeholder placeholder--error" role="alert">{t('result.error')}</p>
        <button type="button" className="btn btn--primary" onClick={() => load(shared)}>{t('result.retry')}</button>
        <button type="button" className="btn btn--ghost" onClick={onEdit}>{t('result.edit')}</button>
      </section>
    );
  }
  if (!data) return <p className="placeholder" role="status">{t('result.loading')}</p>;

  const c = data.components;
  return (
    <section className="result">
      <p className="sample-note">{t('note.sample')}</p>
      <div className={`verdict verdict--${data.level}`}>
        <p className="verdict__crop"><CropIcon crop={data.crop} size={44} /> <span>{t(`crops.${data.crop}`)} · {fmt.format(data.acres)} {t('result.acresUnit')}</span></p>
        <RiskMeter score={data.score} level={data.level} />
        <Badge level={data.level} />
        <p className="verdict__text">{t(`risk.summary.${data.level}`)}</p>
        <button type="button" className="btn btn--ghost listen" onClick={listenToResult}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={SPEAKER} /></svg> {t('voice.listen')}
        </button>
      </div>

      <div className="result__grid">
      <div className="card">
        {['price', 'supply', 'cost'].map((key) => (
          <div className="reason" key={key}>
            <div className="reason__head"><h2 className="reason__title">{t(`components.${key}`)}</h2><Badge level={c[key].level} /></div>
            <p className="reason__text">
              {key === 'price' && t('explain.price', { drop: c.price.worst_drop_pct })}
              {key === 'price' && data.current.above_pct >= 15 && ` ${t('explain.current', { pct: data.current.above_pct })}`}
              {key === 'supply' && t('explain.supply', { share: c.supply.share_pct, normal: c.supply.normal_pct })}
              {key === 'cost' && t('explain.cost', { income: fmt.format(c.cost.income_low), cost: fmt.format(c.cost.cost) })}
            </p>
          </div>
        ))}
      </div>

      <PriceChart history={data.price_history} worstYear={data.worst_drop_year} />
      <Neighbours rows={data.neighbours} chosen={data.crop} />

      <div className="card">
        <h2 className="card__title">{t('alt.title')}</h2>
        {data.alternatives.length === 0 && <p className="reason__text">{t('alt.none')}</p>}
        {data.alternatives.map((a) => (
          <div className="alt" key={a.crop}>
            <div className="reason__head"><h3 className="alt__name"><CropIcon crop={a.crop} size={30} /> {t(`crops.${a.crop}`)}</h3><Badge level={a.level} /></div>
            <p className="reason__text">{t('alt.income', { income: fmt.format(a.income_low) })}</p>
          </div>
        ))}
      </div>

      </div>

      {shared ? <p className="placeholder" role="status">{t('share.done')}</p>
        : <button type="button" className="btn btn--primary btn--wide" onClick={share}>{t('share.button')}</button>}
      <button type="button" className="btn btn--ghost btn--wide" onClick={onEdit}>{t('result.edit')}</button>
      <button type="button" className="link" onClick={reset}>{t('share.reset')}</button>
    </section>
  );
}
