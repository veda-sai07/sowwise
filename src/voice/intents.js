// Simple keyword matching. Keywords from all three languages are checked together,
// because the speech recogniser may return English words even in a Telugu or Hindi session.
const INTENTS = [
  ['data', ['real data', 'sample', 'real', 'डेटा', 'नमूना', 'असली', 'డేటా', 'నమూనా', 'నిజమైన']],
  ['language', ['language', 'भाषा', 'భాష']],
  ['alternatives', ['safer', 'alternative', 'other crop', 'which crop', 'instead', 'सुरक्षित', 'दूसरी फसल', 'कौन सी फसल', 'विकल्प', 'సురక్షిత', 'ఇతర పంట', 'ఏ పంట']],
  ['supply', ['nearby', 'neighbour', 'neighbor', 'same crop', 'supply', 'आसपास', 'पड़ोस', 'योजना', 'చుట్టుపక్కల', 'ప్లాన్', 'రైతులు']],
  ['price', ['price', 'rate', 'harvest', 'भाव', 'दाम', 'कीमत', 'ధర']],
  ['cost', ['cost', 'income', 'profit', 'loss', 'खर्च', 'आमदनी', 'लागत', 'मुनाफ़ा', 'नुकसान', 'ఖర్చు', 'ఆదాయం', 'లాభం', 'నష్టం']],
  ['risk', ['risk', 'mean', 'high', 'low', 'जोखिम', 'मतलब', 'అర్థం', 'అంటే', 'నష్టభయ']],
  ['howto', ['how', 'use', 'start', 'help', 'guide', 'कैसे', 'इस्तेमाल', 'उपयोग', 'मदद', 'शुरू', 'ఎలా', 'వాడ', 'ఉపయోగ', 'సహాయ', 'ప్రారంభ']],
];

export function matchIntent(text) {
  const q = (text || '').toLowerCase();
  for (const [name, words] of INTENTS) {
    if (words.some((w) => q.includes(w))) return name;
  }
  return null;
}

export const CHIPS = ['howto', 'risk', 'supply', 'alternatives', 'data'];
