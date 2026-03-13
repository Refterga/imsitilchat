import React, { useState } from 'react';
import api from '../api/axios';
import { useNavigate, Link } from 'react-router-dom';
import { InputMask } from '@react-input/mask';

const Register = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const validatePassword = (pwd: string) => {
    if (pwd.length < 8) return "Пароль должен быть не менее 8 символов";
    if (!/[A-Z]/.test(pwd)) return "Пароль должен содержать хотя бы одну заглавную букву";
    if (!/[a-z]/.test(pwd)) return "Пароль должен содержать латинские буквы";
    if (!/[0-9]/.test(pwd)) return "Пароль должен содержать цифры";
    if (!/[!@#$%^&*]/.test(pwd)) return "Пароль должен содержать спецсимвол (!@#$%^&*)";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const pwdError = validatePassword(password);
    if (pwdError) {
        setError(pwdError);
        return;
    }
    
    // Simple phone validation
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 11) {
        setError('Введите корректный номер телефона');
        return;
    }

    try {
      await api.post('/auth/register', { username, password, phone });
      navigate('/login');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ошибка регистрации');
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <div className="w-full max-w-md bg-white p-8 rounded shadow">
        <h2 className="text-2xl font-bold mb-6 text-center">Регистрация в iMSITChat</h2>
        {error && <div className="bg-red-100 text-red-700 p-2 mb-4 rounded">{error === 'User already exists' ? 'Пользователь уже существует' : error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700">Имя пользователя</label>
            <input
              type="text"
              className="w-full p-2 border rounded mt-1"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700">Номер телефона</label>
            <InputMask
              mask="+7 (___) ___-__-__"
              replacement={{ _: /\d/ }}
              className="w-full p-2 border rounded mt-1"
              value={phone}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhone(e.target.value)}
              required
              placeholder="+7 (___) ___-__-__"
            />
          </div>
          <div className="mb-6">
            <label className="block text-gray-700">Пароль</label>
            <input
              type="password"
              className="w-full p-2 border rounded mt-1"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <p className="text-xs text-gray-500 mt-1">Минимум 8 символов, заглавная буква, цифры и спецсимволы</p>
          </div>
          <button type="submit" className="w-full bg-green-500 text-white p-2 rounded hover:bg-green-600">Зарегистрироваться</button>
        </form>
        <p className="mt-4 text-center">
          Уже есть аккаунт? <Link to="/login" className="text-blue-500">Войти</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
