import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { X, Camera } from 'lucide-react';
import { InputMask } from '@react-input/mask';

interface ProfileSettingsProps {
  onClose: () => void;
}

const ProfileSettings: React.FC<ProfileSettingsProps> = ({ onClose }) => {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    username: user?.username || '',
    bio: user?.bio || '',
    avatarUrl: user?.avatarUrl || '',
    theme: user?.theme || 'light',
    scale: user?.scale || 1.0,
    phone: user?.phone || '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleScaleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, scale: parseFloat(e.target.value) }));
  };

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setLoading(true);
    try {
      const res = await api.post('/users/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setFormData(prev => ({ ...prev, avatarUrl: res.data.avatarUrl }));
      updateUser({ avatarUrl: res.data.avatarUrl });
    } catch (error) {
      console.error("Failed to upload avatar", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.patch('/users/me', formData);
      updateUser(res.data);
      onClose();
    } catch (error) {
      console.error("Failed to update profile", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
          <X size={24} />
        </button>
        
        <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Настройки профиля</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col items-center mb-4">
             <div className="w-24 h-24 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center overflow-hidden mb-2 border-2 border-blue-500">
                {formData.avatarUrl ? (
                    <img src={formData.avatarUrl} alt="Аватар" className="w-full h-full object-cover" />
                ) : (
                    <span className="text-4xl text-gray-400 dark:text-gray-500">{formData.username.charAt(0).toUpperCase()}</span>
                )}
             </div>
             <label className="text-blue-500 cursor-pointer text-sm flex items-center gap-1 hover:text-blue-600">
                <Camera size={16} />
                <span>Загрузить новое фото</span>
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleAvatarFileChange}
                  className="hidden"
                />
             </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Имя пользователя</label>
            <div className="relative">
                <span className="absolute left-3 top-2 text-gray-500">@</span>
                <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className="w-full p-2 pl-8 border rounded focus:ring-2 focus:ring-blue-500"
                required
                />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Номер телефона</label>
            <InputMask
              mask="+7 (___) ___-__-__"
              replacement={{ _: /\d/ }}
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
              placeholder="+7 (___) ___-__-__"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">О себе</label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Расскажите о себе..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Тема</label>
                <select
                name="theme"
                value={formData.theme}
                onChange={handleChange}
                className="w-full p-2 border rounded"
                >
                <option value="light">Светлая</option>
                <option value="dark">Темная</option>
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Масштаб ({formData.scale})</label>
                <input
                type="range"
                name="scale"
                min="0.8"
                max="1.2"
                step="0.1"
                value={formData.scale}
                onChange={handleScaleChange}
                className="w-full"
                />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition disabled:opacity-50"
          >
            {loading ? 'Сохранение...' : 'Сохранить изменения'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfileSettings;
