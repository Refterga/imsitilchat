import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { MoreVertical, Trash2, Edit2, Play, Pause, FileText } from 'lucide-react';

interface User {
  id: number;
  username: string;
  avatarUrl?: string;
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

interface MessageItemProps {
  message: Message;
  onEdit: (id: number, newContent: string) => void;
  onDelete: (id: number) => void;
}

const MessageItem: React.FC<MessageItemProps> = ({ message, onEdit, onDelete }) => {
  const { user } = useAuth();
  const isMe = message.senderId === user?.id;
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (message.type === 'voice' && message.mediaUrl) {
      audioRef.current = new Audio(message.mediaUrl);
      const handleEnded = () => setIsPlaying(false);
      audioRef.current.addEventListener('ended', handleEnded);
      return () => {
          audioRef.current?.removeEventListener('ended', handleEnded);
          audioRef.current?.pause();
      };
    }
  }, [message.type, message.mediaUrl]);

  const handleTogglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleSaveEdit = () => {
    onEdit(message.id, editContent);
    setIsEditing(false);
    setShowMenu(false);
  };

  if (message.deletedAt) {
    return (
        <div className={`flex ${isMe ? 'justify-end' : 'justify-start'} mb-4`}>
            <div className={`p-3 rounded-lg max-w-xs italic text-gray-500 bg-gray-100 dark:bg-gray-700 dark:text-gray-400`}>
                Сообщение удалено
            </div>
        </div>
    );
  }

  return (
    <div className={`flex ${isMe ? 'justify-end' : 'justify-start'} mb-4 group relative`}>
      <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-[80%]`}>
        {!isMe && (
            <div className="flex items-center gap-2 mb-1">
                {message.sender?.avatarUrl ? (
                    <img src={message.sender.avatarUrl} className="w-6 h-6 rounded-full object-cover" alt={message.sender.username} />
                ) : (
                    <div className="w-6 h-6 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center text-[10px] font-bold text-gray-600 dark:text-gray-300">
                        {message.sender?.username?.charAt(0).toUpperCase() || '?'}
                    </div>
                )}
                <span className="text-xs font-bold text-gray-600 dark:text-gray-300">{message.sender?.username || 'Unknown'}</span>
            </div>
        )}

        <div 
            className={`p-3 rounded-2xl ${
                isMe 
                ? 'bg-blue-500 text-white rounded-br-none shadow-blue-500/20' 
                : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700 rounded-bl-none shadow-sm'
            } shadow-sm relative min-w-[120px] transition-colors duration-200`}
        >
            {isEditing ? (
                <div className="flex flex-col gap-2">
                    <input 
                        className="text-black dark:text-white bg-white dark:bg-gray-700 p-1 rounded border dark:border-gray-600 w-full"
                        value={editContent}
                        onChange={e => setEditContent(e.target.value)}
                        autoFocus
                    />
                    <div className="flex justify-end gap-2">
                        <button onClick={() => setIsEditing(false)} className="text-xs text-gray-500 dark:text-gray-400">Отмена</button>
                        <button onClick={handleSaveEdit} className="text-xs bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600">Сохранить</button>
                    </div>
                </div>
            ) : (
                <>
                    {message.type === 'video_circle' ? (
                        <div className="w-48 h-48 rounded-full overflow-hidden border-2 border-white/20 bg-black">
                            <video 
                                src={message.mediaUrl} 
                                className="w-full h-full object-cover" 
                                controls={false}
                                autoPlay
                                muted
                                loop
                                onClick={(e) => {
                                    const v = e.currentTarget;
                                    v.muted = !v.muted;
                                }}
                            />
                        </div>
                    ) : message.type === 'voice' ? (
                        <div className="flex items-center gap-3 pr-2">
                            <button 
                                onClick={handleTogglePlay} 
                                className={`p-2 rounded-full ${isMe ? 'bg-white text-blue-500' : 'bg-blue-100 dark:bg-blue-900/40 text-blue-500'} hover:opacity-90 transition`}
                            >
                                {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
                            </button>
                            <div className="flex flex-col">
                                <span className="text-sm font-medium">Голосовое сообщение</span>
                                <span className="text-[10px] opacity-70">Аудио</span>
                            </div>
                        </div>
                    ) : message.type === 'image' && message.mediaUrl ? (
                         <div className="max-w-xs">
                             <img src={message.mediaUrl} alt="Image" className="rounded-lg object-cover w-full h-auto" />
                             {message.content && <p className="mt-1 text-sm break-words">{message.content}</p>}
                         </div>
                    ) : message.type === 'video' && message.mediaUrl ? (
                         <div className="max-w-xs">
                             <video src={message.mediaUrl} controls className="rounded-lg w-full h-auto" />
                             {message.content && <p className="mt-1 text-sm break-words">{message.content}</p>}
                         </div>
                    ) : message.type === 'file' && message.mediaUrl ? (
                         <a href={message.mediaUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-blue-500 hover:underline">
                             <FileText size={20} />
                             <span className="truncate max-w-[150px]">{message.content || 'Download File'}</span>
                         </a>
                    ) : (
                        <p className="whitespace-pre-wrap break-words text-sm">{message.content}</p>
                    )}
                    
                    <div className={`flex items-center justify-end gap-1 mt-1 ${isMe ? 'text-blue-100' : 'text-gray-400 dark:text-gray-500'}`}>
                        {message.isEdited && <span className="text-[10px] opacity-70">(изм.)</span>}
                        <span className="text-[10px] opacity-70">
                            {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                    </div>
                </>
            )}
        </div>
      </div>

      {isMe && !isEditing && !message.deletedAt && (
        <div className="relative ml-2 self-center opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={() => setShowMenu(!showMenu)} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600">
                <MoreVertical size={16} />
            </button>
            {showMenu && (
                <div className="absolute right-0 top-8 bg-white dark:bg-gray-800 shadow-lg rounded-lg border dark:border-gray-700 z-10 w-32 overflow-hidden py-1">
                    <button 
                        onClick={() => { setIsEditing(true); setShowMenu(false); }}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 text-gray-700 dark:text-gray-200"
                    >
                        <Edit2 size={14} /> Изменить
                    </button>
                    <button 
                        onClick={() => onDelete(message.id)}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 flex items-center gap-2"
                    >
                        <Trash2 size={14} /> Удалить
                    </button>
                </div>
            )}
        </div>
      )}
      {showMenu && <div className="fixed inset-0 z-0" onClick={() => setShowMenu(false)} />}
    </div>
  );
};

export default MessageItem;
