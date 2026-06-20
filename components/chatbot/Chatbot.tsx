
import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { ChatSession } from '../../services/chatbotService';
import { useMenu } from '../../context/MenuContext';
import { useConfig } from '../../context/ConfigContext';
import { createLiveChatSession } from '../../services/chatbotService';
import { ChatIcon } from './icons/ChatIcon';
import { CloseIcon } from './icons/CloseIcon';
import { SendIcon } from './icons/SendIcon';
import ChatMessageBubble from './ChatMessage';

interface ChatbotProps {
  addToCartByName: (itemName: string, quantity: number) => string;
}

const Chatbot: React.FC<ChatbotProps> = ({ addToCartByName }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [conversation, setConversation] = useState<{user: string, bot: string}[]>([]);
  const [currentUtterance, setCurrentUtterance] = useState({ user: '', bot: '' });
  const [inputText, setInputText] = useState('');

  const { menuItems } = useMenu();
  const { knowledgeBase, chatbotColors, chatbotBranding } = useConfig();
  
  const sessionRef = useRef<ChatSession | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation, currentUtterance]);

  const startConversation = useCallback(async () => {
    if (!menuItems.length || !knowledgeBase) return;
    
    setIsConnecting(true);

    const callbacks = {
      onopen: () => {
        setIsConnecting(false);
      },
      onmessage: (message: { text: string }) => {
        setIsThinking(false);
        setCurrentUtterance(prev => {
          const updated = { ...prev, bot: prev.bot + message.text };
          return updated;
        });
        setTimeout(() => {
          setCurrentUtterance(prev => {
            if (prev.bot) {
              setConversation(c => [...c, prev]);
            }
            return { user: '', bot: '' };
          });
        }, 500);
      },
      onerror: (e: any) => {
        console.error('Chat error:', e);
        setIsConnecting(false);
        setIsThinking(false);
      },
      onclose: () => {
        setIsConnecting(false);
        setIsThinking(false);
      }
    };
    
    const session = createLiveChatSession(menuItems, knowledgeBase, callbacks);
    sessionRef.current = session;
    
  }, [menuItems, knowledgeBase]);

  const stopConversation = useCallback(() => {
    sessionRef.current = null;
  }, []);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputText.trim();
    if (!text) return;

    if (!sessionRef.current) {
      await startConversation();
    }

    const session = sessionRef.current;
    if (!session) return;

    if (currentUtterance.user || currentUtterance.bot) {
        setConversation(c => [...c, currentUtterance]);
    }

    setCurrentUtterance({ user: text, bot: '' });
    setInputText('');
    setIsThinking(true);

    session.sendText(text);
  };

  const handleMenuItemClick = (itemName: string) => {
    const confirmationMessage = addToCartByName(itemName, 1);
    const newTurn = {
        user: `(Añadir ${itemName})`,
        bot: confirmationMessage
    };
    
    if (currentUtterance.user || currentUtterance.bot) {
        setConversation(c => [...c, currentUtterance, newTurn]);
        setCurrentUtterance({ user: '', bot: '' });
    } else {
        setConversation(c => [...c, newTurn]);
    }
  };

  useEffect(() => {
    if (isOpen) {
       setConversation([]);
       setCurrentUtterance({ user: '', bot: '' });
       setConversation([{
           user: '',
           bot: '¡Hola! Soy Geni, el asistente de SiguaPollos. Escribe tu mensaje y te ayudo con el menú. ✨'
       }]);
    } else {
      stopConversation();
    }
  }, [isOpen]);

  const cc = chatbotColors;

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 p-4 shadow-lg transition-transform hover:scale-110 ${isOpen ? 'hidden' : 'block'}`}
        style={{ background: cc.buttonBg, color: cc.headerText }}
        aria-label="Abrir chat de asistente"
      >
        <ChatIcon className="h-8 w-8" />
      </button>

      <div className={`fixed bottom-0 right-0 md:bottom-6 md:right-6 w-full h-full md:w-[400px] md:h-[600px] shadow-2xl flex flex-col transition-transform duration-300 ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}
        style={{ background: cc.inputBg }}>
        <header className="p-4 flex justify-between items-center"
          style={{ background: cc.headerBg, color: cc.headerText }}>
           <div>
            <h3 className="font-bold text-lg">{chatbotBranding.name}</h3>
             <div className="flex items-center gap-2 text-xs" style={{ opacity: 0.9 }}>
                <span className={`h-2 w-2 rounded-full ${isThinking ? 'bg-yellow-400 animate-pulse' : (isConnecting ? 'bg-yellow-400' : 'bg-green-400')}`}></span>
                <span>{isThinking ? "Escribiendo..." : (isConnecting ? "Conectando..." : (
                  chatbotBranding.subtitleWhatsApp
                    ? <a href={`https://wa.me/${chatbotBranding.subtitleWhatsApp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="hover:underline" style={{ color: chatbotColors.headerText }}>{chatbotBranding.subtitle}</a>
                    : chatbotBranding.subtitle
                ))}</span>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} aria-label="Cerrar chat">
            <CloseIcon className="h-6 w-6" />
          </button>
        </header>

        <div className="flex-grow p-4 overflow-y-auto" style={{ background: cc.messageAreaBg }}>
            {conversation.map((turn, index) => (
                <React.Fragment key={index}>
                    {turn.user && !turn.user.startsWith('(Añadir') && <ChatMessageBubble message={{ id: `user-${index}`, text: turn.user, sender: 'user' }} onMenuItemClick={handleMenuItemClick} colors={cc} />}
                    {turn.bot && <ChatMessageBubble message={{ id: `bot-${index}`, text: turn.bot, sender: 'bot' }} onMenuItemClick={handleMenuItemClick} colors={cc} />}
                </React.Fragment>
            ))}
            {currentUtterance.user && <ChatMessageBubble message={{ id: 'current-user', text: currentUtterance.user, sender: 'user' }} onMenuItemClick={handleMenuItemClick} colors={cc} />}
            {currentUtterance.bot && <ChatMessageBubble message={{ id: 'current-bot', text: currentUtterance.bot, sender: 'bot' }} isLoading={isThinking} onMenuItemClick={handleMenuItemClick} colors={cc} />}
            <div ref={messagesEndRef} />
        </div>

        <footer className="p-2 border-t border-gray-200" style={{ background: cc.inputBg }}>
            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                <input
                    ref={inputRef}
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Escribe un mensaje..."
                    className="w-full px-4 py-2 text-base border-2 border-gray-200 focus:outline-none transition"
                    style={{ color: '#212529' }}
                    onFocus={(e) => { e.target.style.borderColor = cc.headerBg; e.target.style.boxShadow = `0 0 0 2px ${cc.headerBg}`; }}
                    onBlur={(e) => { e.target.style.borderColor = '#e5e7eb'; e.target.style.boxShadow = 'none'; }}
                />
                <button
                    type="submit"
                    disabled={!inputText || isThinking}
                    className="p-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ background: cc.buttonBg, color: cc.headerText }}
                    aria-label="Enviar mensaje"
                >
                    <SendIcon className="h-6 w-6" />
                </button>
            </form>
        </footer>
      </div>
    </>
  );
};

export default Chatbot;
