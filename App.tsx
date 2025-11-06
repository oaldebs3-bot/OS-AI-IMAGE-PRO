
import React, { useState, useEffect, useCallback } from 'react';
import { useLocalization, LocalizationProvider } from './hooks/useLocalization';
import LoginScreen from './components/LoginScreen';
import ImageGenerator from './components/ImageGenerator';
import Header from './components/Header';
import { LOCAL_STORAGE_KEY } from './constants';

const MainApp: React.FC = () => {
    const [userEmail, setUserEmail] = useState<string | null>(null);
    const { t } = useLocalization();

    useEffect(() => {
        const storedEmail = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (storedEmail) {
            setUserEmail(storedEmail);
        }
    }, []);

    const handleLogin = useCallback((email: string) => {
        localStorage.setItem(LOCAL_STORAGE_KEY, email);
        setUserEmail(email);
    }, []);

    const handleLogout = useCallback(() => {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
        setUserEmail(null);
    }, []);

    if (!userEmail) {
        return <LoginScreen onLogin={handleLogin} />;
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white font-sans">
            <Header onLogout={handleLogout} userEmail={userEmail} />
            <main className="p-4 sm:p-6 md:p-8">
                <ImageGenerator />
            </main>
        </div>
    );
};

const App: React.FC = () => (
    <LocalizationProvider>
        <MainApp />
    </LocalizationProvider>
);


export default App;
