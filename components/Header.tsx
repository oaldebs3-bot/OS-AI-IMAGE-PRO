
import React from 'react';
import { useLocalization } from '../hooks/useLocalization';
import { LogoutIcon, LanguageIcon } from './IconComponents';

interface HeaderProps {
    onLogout: () => void;
    userEmail: string;
}

const Header: React.FC<HeaderProps> = ({ onLogout, userEmail }) => {
    const { t, language, setLanguage } = useLocalization();
    
    const toggleLanguage = () => {
        setLanguage(language === 'en' ? 'ar' : 'en');
    };

    return (
        <header className="bg-gray-800/50 backdrop-blur-sm sticky top-0 z-10 p-4 flex items-center justify-between border-b border-gray-700">
            <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
                {t('loginTitle')}
            </h1>
            <div className="flex items-center gap-4">
                 <button
                    onClick={toggleLanguage}
                    className="flex items-center gap-2 px-3 py-2 bg-gray-700 text-white rounded-md hover:bg-gray-600 transition-colors text-sm"
                    aria-label="Toggle language"
                >
                    <LanguageIcon className="w-4 h-4" />
                    <span className="hidden sm:inline">{t('languageSwitch')}</span>
                </button>
                <div className="text-sm text-gray-400 hidden md:block">{userEmail}</div>
                <button
                    onClick={onLogout}
                    className="flex items-center gap-2 px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm"
                    aria-label={t('logoutButton')}
                >
                    <LogoutIcon className="w-4 h-4" />
                    <span className="hidden sm:inline">{t('logoutButton')}</span>
                </button>
            </div>
        </header>
    );
};

export default Header;
