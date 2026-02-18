import React from 'react';
import { UserSettings } from '../types';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    settings: UserSettings;
    onSave: (settings: UserSettings) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, settings, onSave }) => {
    if (!isOpen) return null;

    const handleToggleDarkMode = () => {
        onSave({ ...settings, isDarkMode: !settings.isDarkMode });
    };


    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
            <div className={`${settings.isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-100'} w-full max-w-md rounded-2xl shadow-2xl border overflow-hidden transform transition-all animate-scale-in`}>
                <div className="p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className={`text-xl font-bold ${settings.isDarkMode ? 'text-white' : 'text-gray-900'}`}>Configurações</h2>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-500 transition-colors">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    <div className="space-y-6">

                        {/* Dark Mode Toggle */}
                        <div className="flex items-center justify-between p-4 rounded-xl bg-teal-500/10 border border-teal-500/20">
                            <div className="flex items-center space-x-3">
                                <div className={`p-2 rounded-lg ${settings.isDarkMode ? 'bg-slate-700 text-teal-400' : 'bg-white text-teal-600 shadow-sm'}`}>
                                    {settings.isDarkMode ? (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                                        </svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                                        </svg>
                                    )}
                                </div>
                                <div>
                                    <h4 className={`text-sm font-bold ${settings.isDarkMode ? 'text-white' : 'text-teal-900'}`}>Modo Escuro</h4>
                                    <p className={`text-[10px] ${settings.isDarkMode ? 'text-gray-400' : 'text-teal-700'} font-medium`}>Alternar entre tema claro e escuro</p>
                                </div>
                            </div>
                            <button
                                onClick={handleToggleDarkMode}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${settings.isDarkMode ? 'bg-teal-500' : 'bg-gray-300'
                                    }`}
                            >
                                <span
                                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.isDarkMode ? 'translate-x-6' : 'translate-x-1'
                                        }`}
                                />
                            </button>
                        </div>
                    </div>
                </div>

                <div className={`px-6 py-4 flex justify-end ${settings.isDarkMode ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-lg shadow-teal-500/20 active:scale-95 transition-all"
                    >
                        CONCLUÍDO
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SettingsModal;
