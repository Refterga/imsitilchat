import { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { io, Socket } from 'socket.io-client';
import { useNavigate } from 'react-router-dom';
import { LogOut, Settings, MessageSquare, Search } from 'lucide-react';
import MessageItem from '../components/MessageItem';
import MessageInput from '../components/MessageInput';
import ProfileSettings from '../components/ProfileSettings';

interface User {
  id: number;
  username: string;
  avatarUrl?: string;
  bio?: string;
  lastMessage?: string;
  unreadCount?: number;
}

interface Message {
  id: number;
  content: string;
  sender: User;
  receiver: User;
  senderId: number;
  receiverId: number;
  createdAt: string;
  isEdited?: boolean;
  type?: 'text' | 'voice' | 'video_circle' | 'image' | 'video' | 'file';
  mediaUrl?: string;
  deletedAt?: string;
}

const Chat = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [showProfileSettings, setShowProfileSettings] = useState(false);
  const selectedUserRef = useRef<User | null>(null);

  useEffect(() => {
    selectedUserRef.current = selectedUser;
  }, [selectedUser]);

  // Apply theme and scale
  useEffect(() => {
    if (user?.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    if (user?.scale) {
      document.body.style.zoom = `${user.scale}`;
    }
  }, [user?.theme, user?.scale]);

  useEffect(() => {
    if (!user) {
        navigate('/login');
        return;
    }

    const token = localStorage.getItem('token');
    const newSocket = io('http://localhost:3000', {
      extraHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    setSocket(newSocket);

    newSocket.on('connect', () => {
      newSocket.emit('join', { userId: user.id });
    });

    return () => {
      newSocket.disconnect();
    };
  }, [user, navigate]);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message: Message) => {
        const currentSelected = selectedUserRef.current;
        
        // Update messages if this message is for the current chat
        if (currentSelected && (message.senderId === currentSelected.id || message.receiverId === currentSelected.id)) {
            setMessages((prev) => [...prev, message]);
        }

        // Update last message and unread count in user list
        setUsers((prevUsers) => prevUsers.map(u => {
            if (u.id === message.senderId && (!currentSelected || currentSelected.id !== u.id)) {
                return { ...u, lastMessage: message.content, unreadCount: (u.unreadCount || 0) + 1 };
            }
            if (u.id === message.senderId || u.id === message.receiverId) {
                return { ...u, lastMessage: message.content };
            }
            return u;
        }));
    };

    const handleMessageUpdated = (updatedMessage: Message) => {
        setMessages((prev) => prev.map(msg => msg.id === updatedMessage.id ? updatedMessage : msg));
    };

    const handleMessageDeleted = (deletedMessage: Message) => {
        setMessages((prev) => prev.map(msg => msg.id === deletedMessage.id ? deletedMessage : msg));
    };

    socket.on('newMessage', handleNewMessage);
    socket.on('messageUpdated', handleMessageUpdated);
    socket.on('messageDeleted', handleMessageDeleted);

    return () => {
        socket.off('newMessage', handleNewMessage);
        socket.off('messageUpdated', handleMessageUpdated);
        socket.off('messageDeleted', handleMessageDeleted);
    };
  }, [socket]); // Remove selectedUser from dependencies to prevent re-subscribing

  useEffect(() => {
    api.get('/users').then(res => {
      setUsers(res.data.filter((u: User) => u.id !== user?.id));
    }).catch(err => console.error("Failed to load users", err));
  }, [user]);

  useEffect(() => {
    if (selectedUser && user) {
      // Don't clear messages immediately to avoid white flash
      api.get(`/chat/history?userId=${selectedUser.id}`).then(res => {
        setMessages(res.data);
        // Clear unread count for this user
        setUsers(prev => prev.map(u => u.id === selectedUser.id ? { ...u, unreadCount: 0 } : u));
      }).catch(err => console.error("Failed to load history", err));
    }
  }, [selectedUser?.id, user?.id]); // Only depend on IDs

  useEffect(() => {
    if (messages.length > 0) {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = (content: string, type: 'text' | 'voice' | 'video_circle' | 'image' | 'video' | 'file', mediaUrl?: string) => {
    if (!socket || !selectedUser || !user) return;

    const payload = {
      senderId: user.id,
      receiverId: selectedUser.id,
      content,
      type,
      mediaUrl
    };

    socket.emit('sendMessage', payload, (response: Message) => {
        setMessages((prev) => [...prev, response]);
    });
  };

  const handleEditMessage = (id: number, content: string) => {
    if (!socket) return;
    socket.emit('editMessage', { messageId: id, content });
  };

  const handleDeleteMessage = (id: number) => {
    if (!socket) return;
    socket.emit('deleteMessage', { messageId: id });
  };

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      {/* Sidebar */}
      <div className="w-80 bg-white dark:bg-gray-800 border-r dark:border-gray-700 flex flex-col">
        <div className="p-4 border-b dark:border-gray-700 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold overflow-hidden">
                    {user?.avatarUrl ? <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" /> : user?.username.charAt(0).toUpperCase()}
                </div>
                <div>
                    <h2 className="font-bold text-gray-800 dark:text-white">{user?.username}</h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400">@{user?.username}</p>
                </div>
            </div>
            <div className="flex gap-2">
                <button 
                    onClick={() => setShowProfileSettings(true)}
                    className="p-2 text-gray-500 hover:text-blue-500 transition rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                    <Settings size={20} />
                </button>
                <button 
                    onClick={logout}
                    className="p-2 text-gray-500 hover:text-red-500 transition rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                    <LogOut size={20} />
                </button>
            </div>
        </div>
        
        <div className="p-4">
            <div className="relative">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                    type="text"
                    placeholder="Поиск пользователей..."
                    className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-700 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2">
            <h3 className="text-xs font-semibold text-gray-400 uppercase mb-2 px-2">Диалоги</h3>
            {filteredUsers.map((u) => (
                <div
                    key={u.id}
                    onClick={() => setSelectedUser(u)}
                    className={`p-3 rounded-xl flex items-center gap-3 cursor-pointer transition-all duration-200 ${
                        selectedUser?.id === u.id 
                        ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800 shadow-sm' 
                        : 'hover:bg-gray-100 dark:hover:bg-gray-700/50'
                    }`}
                >
                    <div className="relative">
                        <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-300 font-bold overflow-hidden border-2 border-white dark:border-gray-800">
                            {u.avatarUrl ? <img src={u.avatarUrl} alt={u.username} className="w-full h-full object-cover" /> : u.username.charAt(0).toUpperCase()}
                        </div>
                        {u.unreadCount ? (
                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 text-white text-[10px] flex items-center justify-center rounded-full border-2 border-white dark:border-gray-800 font-bold">
                                {u.unreadCount}
                            </div>
                        ) : null}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-baseline">
                            <h4 className="font-bold text-gray-900 dark:text-gray-100 truncate">{u.username}</h4>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                            {u.lastMessage === 'Voice Message' ? 'Голосовое сообщение' : 
                             u.lastMessage === 'Video Message' ? 'Видео-сообщение' : 
                             u.lastMessage || u.bio || 'Нет сообщений'}
                        </p>
                    </div>
                </div>
            ))}
            {filteredUsers.length === 0 && (
                <div className="p-4 text-center text-gray-400 text-sm">Пользователи не найдены</div>
            )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-gray-50 dark:bg-gray-900">
        {selectedUser ? (
            <>
                <div className="h-16 bg-white dark:bg-gray-800 border-b dark:border-gray-700 flex items-center px-6 justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                         <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-300 font-bold overflow-hidden">
                             {selectedUser.avatarUrl ? <img src={selectedUser.avatarUrl} alt={selectedUser.username} className="w-full h-full object-cover" /> : selectedUser.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-900 dark:text-white">{selectedUser.username}</h3>
                            {selectedUser.bio && <p className="text-xs text-gray-500 dark:text-gray-400">{selectedUser.bio}</p>}
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {messages.map((msg) => (
                        <MessageItem 
                            key={msg.id} 
                            message={msg} 
                            onEdit={handleEditMessage}
                            onDelete={handleDeleteMessage}
                        />
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                <MessageInput onSendMessage={handleSendMessage} />
            </>
        ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400 dark:text-gray-500">
                <MessageSquare size={64} className="mb-4 opacity-20" />
                <p className="text-lg">Выберите чат, чтобы начать общение</p>
            </div>
        )}
      </div>

      {showProfileSettings && <ProfileSettings onClose={() => setShowProfileSettings(false)} />}
    </div>
  );
};

export default Chat;
