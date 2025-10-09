import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { User as UserIcon } from 'lucide-react';

const Profile: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    if (!user) {
        return <div>Loading profile...</div>
    }

    const handleEditProfile = () => {
        navigate('/profile/edit');
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Profile</h2>
            
            <Card title="Admin Profile">
                <div className="flex flex-col items-center text-center">
                    <div className="w-24 h-24 bg-primary text-white flex items-center justify-center rounded-full text-4xl font-bold mb-4">
                        {user.name.charAt(0).toUpperCase()}
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white">{user.name}</h3>
                    <p className="text-gray-500 dark:text-gray-400">{user.email}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Role: {user.role.toUpperCase()}</p>
                    <button 
                        onClick={handleEditProfile}
                        className="mt-6 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark w-full max-w-xs"
                    >
                        Edit Profile
                    </button>
                </div>
            </Card>
        </div>
    );
};

export default Profile;