import { createContext, ReactNode, useContext, useState } from 'react';

export const languages = ['English', 'Afrikaans', 'isiZulu', 'isiXhosa'];

// English phrase: [Afrikaans, isiZulu, isiXhosa]. Have native speakers check these before launch.
const words: Record<string, [string, string, string]> = {
  Home: ['Tuis', 'Ikhaya', 'Ikhaya'],
  Calendar: ['Kalender', 'Ikhalenda', 'Ikhalenda'],
  Chat: ['Gesels', 'Ingxoxo', 'Incoko'],
  Profile: ['Profiel', 'Iphrofayela', 'Iprofayile'],
  Settings: ['Instellings', 'Izilungiselelo', 'Iisethingi'],
  Notifications: ['Kennisgewings', 'Izaziso', 'Izaziso'],
  Medications: ['Medisyne', 'Imithi', 'Amayeza'],
  Medication: ['Medisyne', 'Umuthi', 'Iyeza'],
  Tasks: ['Take', 'Imisebenzi', 'Imisebenzi'],
  Reports: ['Verslae', 'Imibiko', 'Iingxelo'],
  Consultation: ['Konsultasie', 'Ukubonana', 'Ukubonana'],
  'Care Chat': ['Sorggesels', 'Ingxoxo', 'Incoko'],
  Language: ['Taal', 'Ulimi', 'Ulwimi'],
  'Quick Actions': ['Vinnige aksies', 'Izenzo ezisheshayo', 'Izenzo ezikhawulezayo'],
  'Today’s Activities': ['Vandag se aktiwiteite', 'Imisebenzi yanamuhla', 'Imisebenzi yanamhlanje'],
  'Recent Activity': ['Onlangse aktiwiteit', 'Okwenzeke muva', 'Okwenzeke kutshanje'],
  'View All': ['Sien alles', 'Buka konke', 'Jonga konke'],
  Hi: ['Hallo', 'Sawubona', 'Molo'],
  'Add Medication': ['Voeg medisyne by', 'Engeza umuthi', 'Yongeza iyeza'],
  'Add Task': ['Voeg taak by', 'Engeza umsebenzi', 'Yongeza umsebenzi'],
  'Add Care Member': ['Voeg lid by', 'Engeza ilungu', 'Yongeza ilungu'],
  'Save Changes': ['Stoor veranderinge', 'Londoloza izinguquko', 'Gcina utshintsho'],
  Close: ['Maak toe', 'Vala', 'Vala'],
};

const Context = createContext({ language: 'English', setLanguage: (_: string) => {}, t: (text: string) => text });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState('English');
  // Anything without a translation stays in English
  const t = (text: string) => words[text]?.[languages.indexOf(language) - 1] ?? text;
  return <Context.Provider value={{ language, setLanguage, t }}>{children}</Context.Provider>;
}

export const useLanguage = () => useContext(Context);
