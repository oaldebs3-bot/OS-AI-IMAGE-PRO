import React, { useState } from 'react';
import { useLocalization } from '../hooks/useLocalization';
import { LanguageIcon, GoogleIcon } from './IconComponents';

interface LoginScreenProps {
    onLogin: (email: string) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const { t, language, setLanguage } = useLocalization();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setError(t('invalidEmailError'));
            return;
        }

        if (!password) {
            setError(t('passwordRequiredError'));
            return;
        }

        if (isSignUp && password !== confirmPassword) {
            setError(t('passwordsDoNotMatchError'));
            return;
        }

        onLogin(email);
    };
    
    const handleGoogleLogin = () => {
        // Simulate Google login
        onLogin('user@google.com');
    };

    const toggleLanguage = () => {
        setLanguage(language === 'en' ? 'ar' : 'en');
    };

    const toggleAuthMode = () => {
        setIsSignUp(!isSignUp);
        setError('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 p-4 relative">
             <button
                onClick={toggleLanguage}
                className="absolute top-4 end-4 flex items-center gap-2 px-3 py-2 bg-gray-700 text-white rounded-md hover:bg-gray-600 transition-colors"
                aria-label="Toggle language"
            >
                <LanguageIcon className="w-5 h-5" />
                <span>{t('languageSwitch')}</span>
            </button>
            <div className="w-full max-w-sm text-center">
                <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600 mb-2">
                    {t('loginTitle')}
                </h1>
                <p className="text-gray-400 mb-8">{t('loginSubtitle')}</p>

                <div className="space-y-4">
                    <button
                        onClick={handleGoogleLogin}
                        className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-white text-gray-800 font-medium rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-blue-500 transition-all duration-300"
                    >
                        <GoogleIcon className="w-6 h-6" />
                        {t('continueWithGoogle')}
                    </button>

                    <div className="flex items-center">
                        <div className="flex-grow border-t border-gray-700"></div>
                        <span className="flex-shrink mx-4 text-gray-500 text-sm">{t('orDivider')}</span>
                        <div className="flex-grow border-t border-gray-700"></div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={t('emailPlaceholder')}
                            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                            dir="auto"
                            autoComplete="email"
                        />
                         <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder={t('passwordPlaceholder')}
                            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                            autoComplete={isSignUp ? "new-password" : "current-password"}
                        />
                        {isSignUp && (
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder={t('confirmPasswordPlaceholder')}
                                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                autoComplete="new-password"
                            />
                        )}
                        {error && <p className="text-red-400 text-sm text-start">{error}</p>}
                        <button
                            type="submit"
                            className="w-full py-3 px-4 bg-purple-600 text-white font-semibold rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-purple-500 transition-all duration-300 transform hover:scale-105"
                        >
                            {t('continueButton')}
                        </button>
                    </form>

                     <p className="text-sm text-gray-400">
                        {isSignUp ? t('loginPrompt') : t('signUpPrompt')}{' '}
                        <button onClick={toggleAuthMode} className="font-medium text-purple-400 hover:text-purple-300">
                            {isSignUp ? t('loginLink') : t('signUpLink')}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginScreen;
