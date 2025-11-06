
import React, { createContext, useState, useContext, useEffect, useMemo, useCallback } from 'react';
import { en } from '../localization/en';
import { ar } from '../localization/ar';

type Language = 'en' | 'ar';
type Translations = typeof en;

interface LocalizationContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: keyof Translations) => string;
}

const translations: Record<Language, Translations> = { en, ar };

const LocalizationContext = createContext<LocalizationContextType | undefined>(undefined);

export const LocalizationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [language, setLanguage] = useState<Language>('en');

    useEffect(() => {
        const doc = document.documentElement;
        doc.lang = language;
        doc.dir = language === 'ar' ? 'rtl' : 'ltr';
    }, [language]);
    
    const t = useCallback((key: keyof Translations): string => {
        return translations[language][key] || translations['en'][key];
    }, [language]);

    const value = useMemo(() => ({ language, setLanguage, t }), [language, t]);

    // FIX: Replaced JSX with React.createElement to be compatible with a .ts file extension.
    return React.createElement(LocalizationContext.Provider, { value }, children);
};

export const useLocalization = (): LocalizationContextType => {
    const context = useContext(LocalizationContext);
    if (context === undefined) {
        throw new Error('useLocalization must be used within a LocalizationProvider');
    }
    return context;
};
