import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Header from './components/Header.jsx';
import Welcome from './components/Welcome.jsx';
import FarmForm from './components/FarmForm.jsx';
import Result from './components/Result.jsx';
import VoiceHelper from './components/VoiceHelper.jsx';
import { useVoice } from './voice/VoiceContext.jsx';

export default function App() {
  const { t, i18n } = useTranslation();
  const voice = useVoice();
  const [step, setStep] = useState('welcome');
  const [farm, setFarm] = useState({ district: 'guntur', crop: '', acres: '', cost: '' });

  useEffect(() => {
    if (voice.tourOn) voice.speakTour(step);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, voice.tourOn, i18n.language]);

  return (
    <div className="app">
      <Header />
      <main className="main" aria-label={t('app.name')}>
        {step === 'welcome' && <Welcome onStart={() => setStep('form')} />}
        {step === 'form' && (
          <FarmForm
            initial={farm}
            onBack={() => setStep('welcome')}
            onSubmit={(values) => {
              setFarm(values);
              setStep('result');
            }}
          />
        )}
        {step === 'result' && <Result farm={farm} onEdit={() => setStep('form')} />}
      </main>
      <VoiceHelper />
    </div>
  );
}
