import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Chat, Message } from '../types/chat';
import { loadChatsFromDB, saveChatsToDB } from '../utils/db';

interface ChatsContextType {
  chats: Chat[];
  activeChatId: string | null;
  setActiveChatId: (id: string | null) => void;
  createNewChat: (firstMessage?: string) => void;
  deleteChat: (id: string) => void;
  renameChat: (id: string, newTitle: string) => void;
  updateChatMessages: (chatId: string, messagesOrUpdater: Message[] | ((prev: Message[]) => Message[])) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filteredChats: Chat[];
}

const ChatsContext = createContext<ChatsContextType | undefined>(undefined);

export const ChatsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadChats = async () => {
      try {
        const loadedChats = await loadChatsFromDB();
        if (loadedChats.length > 0) {
          setChats(loadedChats);
          setActiveChatId(loadedChats[0].id);
        } else {
          const defaultChat: Chat = {
            id: Date.now().toString(),
            title: 'Новый чат',
            createdAt: Date.now(),
            messages: [],
          };
          setChats([defaultChat]);
          setActiveChatId(defaultChat.id);
          await saveChatsToDB([defaultChat]);
        }
      } catch (error) {
        console.error('Ошибка загрузки чатов:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadChats();
  }, []);

  useEffect(() => {
    if (!isLoading && chats.length > 0) {
      saveChatsToDB(chats).catch(console.error);
    }
  }, [chats, isLoading]);

  const createNewChat = async (firstMessage?: string) => {
    const newChat: Chat = {
      id: Date.now().toString(),
      title: firstMessage ? firstMessage.slice(0, 30) : 'Новый чат',
      createdAt: Date.now(),
      messages: [],
    };
    setChats(prev => [newChat, ...prev]);
    setActiveChatId(newChat.id);
  };

  const deleteChat = async (id: string) => {
    if (window.confirm('Удалить этот чат?')) {
      const newChats = chats.filter(c => c.id !== id);
      setChats(newChats);
      if (activeChatId === id) {
        setActiveChatId(newChats[0]?.id || null);
      }
    }
  };

  const renameChat = (id: string, newTitle: string) => {
    setChats(prev => prev.map(c =>
      c.id === id ? { ...c, title: newTitle.slice(0, 50) } : c
    ));
  };

  const updateChatMessages = (chatId: string, messagesOrUpdater: Message[] | ((prev: Message[]) => Message[])) => {
    setChats(prev => prev.map(c => {
      if (c.id === chatId) {
        const newMessages = typeof messagesOrUpdater === 'function'
          ? messagesOrUpdater(c.messages)
          : messagesOrUpdater;
        return { ...c, messages: newMessages };
      }
      return c;
    }));
  };

  const filteredChats = chats.filter(chat => {
    if (chat.title.toLowerCase().includes(searchQuery.toLowerCase())) {
      return true;
    }
    return chat.messages.some(msg => {
      if (typeof msg.content === 'string') {
        return msg.content.toLowerCase().includes(searchQuery.toLowerCase());
      }
      return false;
    });
  });

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div>Загрузка чатов...</div>
      </div>
    );
  }

  return (
    <ChatsContext.Provider value={{
      chats,
      activeChatId,
      setActiveChatId,
      createNewChat,
      deleteChat,
      renameChat,
      updateChatMessages,
      searchQuery,
      setSearchQuery,
      filteredChats,
    }}>
      {children}
    </ChatsContext.Provider>
  );
};

export const useChats = () => {
  const context = useContext(ChatsContext);
  if (!context) {
    throw new Error('useChats must be used within ChatsProvider');
  }
  return context;
};