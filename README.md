# SowWise

Tagline: Think before you sow.

Crop planning tool that warns farmers about price risk before they sow.
Languages: Telugu, Hindi, English (switch any time from the header).

## Run it

1. Install Node.js 20 or newer from nodejs.org
2. In this folder, run:

       npm install
       npm run dev

3. Open the address shown in the terminal (usually http://localhost:5173)

## Run the backend (needed for results)

Open a second terminal (click + in the VS Code terminal bar), then:

    cd backend
    pip install -r requirements.txt
    python -m uvicorn main:app --reload --port 8000

The database is created and filled with sample data on first start.
The frontend sends `/api` requests to port 8000 automatically.

## Voice helper

- Spoken welcome guide (first visit), a Listen button on the result, and a Help panel with questions.
- Uses the browser's built-in speech (free, no server). Speaking a question works best in Chrome.
- Telugu voice depends on the device. If a voice is missing, the text is shown instead.
- Answers are in `src/locales/*.json` under `voice.a.*`; keywords are in `src/voice/intents.js`.

## Where things are

- `backend/` - FastAPI server: `main.py` (API), `risk.py` (scoring), `seed.py` (data loading)
- `backend/data/` - `prices_sample.csv` (SAMPLE prices, not real), `crops.json` (yield, cost, normal share)

- `src/locales/` - all screen text: `en.json`, `te.json`, `hi.json`
- `src/components/` - Header, LanguageSwitcher, Welcome, FarmForm, Result
- `src/data/options.js` - district and crop lists
- `src/i18n.js` - language setup (the chosen language is remembered)

## Add text in all three languages

Add the same key to all three files in `src/locales/`, then use `t('your.key')`.
