import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DISTRICTS, CROPS } from '../data/options.js';
import CropIcon from './CropIcon.jsx';

export default function FarmForm({ initial, onSubmit, onBack }) {
  const { t } = useTranslation();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});

  const set = (name) => (e) => {
    setValues((v) => ({ ...v, [name]: e.target.value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  function validate() {
    const next = {};
    if (!values.district) next.district = 'errors.required';
    if (!values.crop) next.crop = 'errors.required';
    for (const key of ['acres', 'cost']) {
      if (values[key] === '') next[key] = 'errors.required';
      else if (!(Number(values[key]) > 0)) next[key] = 'errors.number';
    }
    return next;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length === 0) onSubmit(values);
  }

  const error = (name) =>
    errors[name] ? (
      <p className="field__error" id={`${name}-error`} role="alert">
        {t(errors[name])}
      </p>
    ) : null;
  const describe = (name) => (errors[name] ? `${name}-error` : undefined);

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <h1 className="form__title">{t('form.title')}</h1>

      <div className="field">
        <label htmlFor="district">{t('form.district')}</label>
        <select id="district" value={values.district} onChange={set('district')} aria-invalid={!!errors.district} aria-describedby={describe('district')}>
          <option value="">{t('form.select')}</option>
          {DISTRICTS.map((d) => (
            <option key={d} value={d}>{t(`districts.${d}`)}</option>
          ))}
        </select>
        {error('district')}
      </div>

      <div className="field">
        <span className="field__label" id="crop-label">{t('form.crop')}</span>
        <div className="tiles" role="radiogroup" aria-labelledby="crop-label" aria-describedby={describe('crop')}>
          {CROPS.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={values.crop === c}
              className={`tile${values.crop === c ? ' tile--on' : ''}`}
              onClick={() => {
                setValues((v) => ({ ...v, crop: c }));
                setErrors((er) => ({ ...er, crop: undefined }));
              }}
            >
              <CropIcon crop={c} size={44} />
              <span className="tile__name">{t(`crops.${c}`)}</span>
            </button>
          ))}
        </div>
        {error('crop')}
      </div>

      <div className="field">
        <label htmlFor="acres">{t('form.acres')}</label>
        <input id="acres" type="number" inputMode="decimal" min="0" step="any" value={values.acres} onChange={set('acres')} aria-invalid={!!errors.acres} aria-describedby={describe('acres')} />
        {error('acres')}
      </div>

      <div className="field">
        <label htmlFor="cost">{t('form.cost')}</label>
        <input id="cost" type="number" inputMode="numeric" min="0" step="any" value={values.cost} onChange={set('cost')} aria-invalid={!!errors.cost} aria-describedby={describe('cost')} />
        <p className="field__hint">{t('form.costHint')}</p>
        {Number(values.cost) > 300000 && <p className="field__warn">{t('form.costHigh')}</p>}
        {error('cost')}
      </div>

      <div className="actions">
        <button type="button" className="btn btn--ghost" onClick={onBack}>{t('form.back')}</button>
        <button type="submit" className="btn btn--primary">{t('form.submit')}</button>
      </div>
    </form>
  );
}
