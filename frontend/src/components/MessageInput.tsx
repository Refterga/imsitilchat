import React, { useState, useRef } from 'react';
import EmojiPicker from 'emoji-picker-react';
import { Send, Smile, Mic, StopCircle, Video, Paperclip } from 'lucide-react';
import api from '../api/axios';

interface MessageInputProps {
  onSendMessage: (content: string, type: 'text' | 'voice' | 'video_circle' | 'image' | 'video' | 'file', mediaUrl?: string) => void;
}

const MessageInput: React.FC<MessageInputProps> = ({ onSendMessage }) => {
  const [message, setMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingType, setRecordingType] = useState<'voice' | 'video' | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleEmojiClick = (emojiObject: any) => {
    setMessage(prev => prev + emojiObject.emoji);
    setShowEmojiPicker(false);
  };

  const handleSend = () => {
    if (message.trim()) {
      onSendMessage(message, 'text');
      setMessage('');
    }
  };

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/chat/attachment', formData);
      const { fileUrl, type, originalName } = res.data;
      
      // Map backend type to frontend type if necessary, or just use it directly
      // Backend returns: 'image', 'video', or 'file'
      onSendMessage(originalName, type as any, fileUrl);
    } catch (error) {
      console.error("Ошибка загрузки файла", error);
    }
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const startRecording = async (type: 'voice' | 'video') => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: true, 
        video: type === 'video' ? { width: 400, height: 400, facingMode: 'user' } : false 
      });
      streamRef.current = stream;
      
      if (type === 'video' && videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(audioChunksRef.current, { type: type === 'video' ? 'video/webm' : 'audio/webm' });
        
        const formData = new FormData();
        formData.append('file', blob, type === 'video' ? 'video.webm' : 'audio.webm');

        try {
          const endpoint = type === 'video' ? '/chat/video' : null;
          if (endpoint) {
            const res = await api.post(endpoint, formData);
            onSendMessage(type === 'video' ? 'Видео-сообщение' : 'Голосовое сообщение', type === 'video' ? 'video_circle' : 'voice', res.data.videoUrl);
          } else {
            // For voice, we were using base64 before, but let's stick to base64 for voice for now as per previous impl
            // Actually, let's keep it consistent.
            const reader = new FileReader();
            reader.readAsDataURL(blob);
            reader.onloadend = () => {
                onSendMessage('Голосовое сообщение', 'voice', reader.result as string);
            };
          }
        } catch (error) {
          console.error("Загрузка не удалась", error);
        }

        stream.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingType(type);
    } catch (err) {
      console.error("Error accessing media devices", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setRecordingType(null);
    }
  };

  return (
    <div className="p-4 bg-white dark:bg-gray-800 border-t dark:border-gray-700 flex flex-col gap-2 relative transition-colors duration-200">
      {isRecording && recordingType === 'video' && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full overflow-hidden border-4 border-blue-500 shadow-xl bg-black">
          <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover scale-x-[-1]" />
        </div>
      )}

      <div className="flex items-center gap-2">
        {showEmojiPicker && (
          <div className="absolute bottom-16 left-4 z-10">
            <EmojiPicker onEmojiClick={handleEmojiClick} theme={document.documentElement.classList.contains('dark') ? 'dark' as any : 'light' as any} />
          </div>
        )}
        
        <button 
          className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          onClick={handleFileClick}
        >
          <Paperclip size={24} />
        </button>
        <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
        />

        <button 
          className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
        >
          <Smile size={24} />
        </button>

        <input
          type="text"
          className="flex-1 p-2 bg-gray-100 dark:bg-gray-700 border-none rounded-full px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
          placeholder="Напишите сообщение..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
        />

        {message.trim() ? (
          <button 
              className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition shadow-sm"
              onClick={handleSend}
          >
              <Send size={20} />
          </button>
        ) : (
          <div className="flex gap-1">
            <button 
                className={`p-2 rounded-full transition ${isRecording && recordingType === 'video' ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'}`}
                onClick={isRecording ? stopRecording : () => startRecording('video')}
            >
                {isRecording && recordingType === 'video' ? <StopCircle size={20} /> : <Video size={20} />}
            </button>
            <button 
                className={`p-2 rounded-full transition ${isRecording && recordingType === 'voice' ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'}`}
                onClick={isRecording ? stopRecording : () => startRecording('voice')}
            >
                {isRecording && recordingType === 'voice' ? <StopCircle size={20} /> : <Mic size={20} />}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageInput;
