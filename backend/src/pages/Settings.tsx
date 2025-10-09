import React, { useState } from 'react';
import Card from '../components/Card';
import { useTheme } from '../context/ThemeContext';
import api from '../api';

const Settings: React.FC = () => {
    const { theme, toggleTheme } = useTheme();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);

        if (newPassword !== confirmPassword) {
            setMessage({ text: 'New passwords do not match.', type: 'error' });
            return;
        }

        try {
            await api.put('/settings/password', {
                current_password: currentPassword,
                new_password: newPassword,
            });
            setMessage({ text: 'Password updated successfully!', type: 'success' });
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error: any) {
            setMessage({ text: error.response?.data?.detail || 'Failed to update password.', type: 'error' });
        }
    };


    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Settings</h2>
            
            <div className="max-w-2xl mx-auto space-y-6">
                {/* Change Password */}
                <Card title="Change Password">
                    <form onSubmit={handlePasswordChange} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Current Password</label>
                            <input type="password" placeholder="••••••••" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="mt-1 w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">New Password</label>
                            <input type="password" placeholder="••••••••" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="mt-1 w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Confirm New Password</label>
                            <input type="password" placeholder="••••••••" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="mt-1 w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                        </div>

                        {message && (
                            <div className={`p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {message.text}
                            </div>
                        )}

                        <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark">Save Password</button>
                    </form>
                </Card>

                {/* Appearance */}
                <Card title="Appearance">
                    <div className="flex items-center justify-between">
                        <p className="text-gray-700 dark:text-gray-300">Theme</p>
                        <div className="flex items-center space-x-2 p-1 bg-gray-200 dark:bg-gray-700 rounded-lg">
                            <button
                                onClick={() => theme === 'dark' && toggleTheme()}
                                className={`px-3 py-1 rounded-md text-sm ${theme === 'light' ? 'bg-white shadow' : 'text-gray-400'}`}
                            >
                                Light
                            </button>
                            <button
                                onClick={() => theme === 'light' && toggleTheme()}
                                className={`px-3 py-1 rounded-md text-sm ${theme === 'dark' ? 'bg-dark-card shadow text-white' : 'text-gray-500'}`}
                            >
                                Dark
                            </button>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default Settings;