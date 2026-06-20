
import React from 'react';
import type { ChatMessage } from '../../types';
import type { ChatbotColors } from '../../types';
import { BotIcon } from './icons/BotIcon';
import { UserIcon } from './icons/UserIcon';

interface ChatMessageBubbleProps {
  message: ChatMessage;
  isLoading?: boolean;
  onMenuItemClick: (itemName: string) => void;
  colors: ChatbotColors;
}

// Simple markdown-like parser for rich content with line break support
const parseContent = (text: string, onMenuItemClick: (itemName: string) => void) => {
    const lines = text.split('\n');
    const result: React.ReactNode[] = [];
    
    lines.forEach((line, lineIndex) => {
      if (lineIndex > 0) {
        result.push(<br key={`br-${lineIndex}`} />);
      }
      if (!line) return;
      
      const parts = line.split(/(\\[image:.*?\\]|\\[video:.*?\\]|\\[link:.*?\\|.*?\\]|\\[menu_item:.*?\\])/g);
      parts.forEach((part, index) => {
        if (!part) return;

        const imageMatch = part.match(/\\[image:(.*?)\\]/);
        if (imageMatch) {
            result.push(<img key={`${lineIndex}-${index}`} src={imageMatch[1]} alt="Contenido del chat" className="rounded my-2 max-w-full h-auto" />);
            return;
        }
        
        const videoMatch = part.match(/\\[video:(.*?)\\]/);
        if (videoMatch) {
            result.push(
                <div key={`${lineIndex}-${index}`} className="aspect-w-16 aspect-h-9 my-2">
                    <iframe 
                        className="w-full h-full rounded"
                        src={`https://www.youtube.com/embed/${videoMatch[1]}`}
                        title="YouTube video player" 
                        frameBorder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                        allowFullScreen>
                    </iframe>
                </div>
            );
            return;
        }

        const linkMatch = part.match(/\\[link:(.*?)\\|(.*?)\\]/);
        if (linkMatch) {
            result.push(<a key={`${lineIndex}-${index}`} href={linkMatch[1]} target="_blank" rel="noopener noreferrer" className="text-info font-semibold underline hover:opacity-80">{linkMatch[2]}</a>);
            return;
        }

        const menuItemMatch = part.match(/\\[menu_item:(.*?)\\]/);
        if (menuItemMatch) {
            const dishName = menuItemMatch[1];
            result.push(
                <button 
                    key={`${lineIndex}-${index}`} 
                    onClick={() => onMenuItemClick(dishName)}
                    className="block w-full text-left bg-secondary text-primary font-bold my-1 py-2 px-3 rounded hover:bg-amber-300 transition-all text-sm shadow"
                >
                    + Añadir {dishName}
                </button>
            );
            return;
        }

        result.push(<span key={`${lineIndex}-${index}`}>{part}</span>);
      });
    });
    
    return result;
};


const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = ({ message, isLoading = false, onMenuItemClick, colors }) => {
  const isBot = message.sender === 'bot';

  return (
    <div className={`flex items-start gap-3 my-4 ${isBot ? '' : 'justify-end'}`}>
      {isBot && (
        <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ background: colors.botBg, color: colors.botText }}>
          <BotIcon className="h-5 w-5" />
        </div>
      )}
      <div className="px-4 py-3 rounded-lg max-w-xs md:max-w-sm"
        style={{
          background: isBot ? colors.botBg : colors.userBg,
          color: isBot ? colors.botText : colors.userText,
        }}
      >
        {isLoading ? (
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 bg-white/60 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
            <span className="h-2 w-2 bg-white/60 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
            <span className="h-2 w-2 bg-white/60 rounded-full animate-bounce"></span>
          </div>
        ) : (
          <div className="prose prose-sm space-y-2" style={{ color: isBot ? colors.botText : colors.userText }}>
            {parseContent(message.text, onMenuItemClick)}
          </div>
        )}
      </div>
       {!isBot && (
        <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ background: colors.userBg, color: colors.userText }}>
          <UserIcon className="h-5 w-5" />
        </div>
      )}
    </div>
  );
};

export default ChatMessageBubble;
