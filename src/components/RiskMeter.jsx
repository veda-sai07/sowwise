import { useTranslation } from 'react-i18next';

// Semicircle gauge. Score 0-100 is split like the engine: <25 low, <50 medium, else high.
const R = 80;
const CX = 100;
const CY = 100;
const pt = (score, r = R) => {
  const a = Math.PI * (1 - score / 100);
  return [CX + r * Math.cos(a), CY - r * Math.sin(a)];
};
const arc = (from, to) => {
  const [x1, y1] = pt(from);
  const [x2, y2] = pt(to);
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R} ${R} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
};

export default function RiskMeter({ score, level }) {
  const { t } = useTranslation();
  const s = Math.max(0, Math.min(100, score));
  const [nx, ny] = pt(s, 62);
  return (
    <div className="meter" role="img" aria-label={t('meter.aria', { score: s, level: t(`risk.level.${level}`) })}>
      <svg viewBox="0 0 200 116" className="meter__svg">
        <path d={arc(0, 25)} className="meter__seg meter__seg--low" />
        <path d={arc(25, 50)} className="meter__seg meter__seg--medium" />
        <path d={arc(50, 100)} className="meter__seg meter__seg--high" />
        <line x1={CX} y1={CY} x2={nx} y2={ny} className="meter__needle" />
        <circle cx={CX} cy={CY} r="8" className="meter__hub" />
      </svg>
      <div className="meter__labels" aria-hidden="true">
        <span>{t('meter.low')}</span>
        <span>{t('meter.high')}</span>
      </div>
    </div>
  );
}
