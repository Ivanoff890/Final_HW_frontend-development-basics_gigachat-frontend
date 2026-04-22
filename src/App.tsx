import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { sendMessageStream, stopGeneration } from './api/gigachat';
import { Message } from './types/chat';
import { ChatsProvider, useChats } from './contexts/ChatsContext';
import MarkdownRenderer from './components/MarkdownRenderer';
import Sidebar from './components/Sidebar';
import './App.css';

const ChatApp: React.FC = () => {
  const { activeChatId, chats, updateChatMessages, createNewChat } = useChats();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [streamingContent, setStreamingContent] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeChat = chats.find(c => c.id === activeChatId);
  const messages = useMemo(() => activeChat?.messages || [], [activeChat?.messages]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingContent]);

  const handleSend = useCallback(async () => {
    if (!input.trim() || loading || !activeChatId) return;

    const userMessage: Message = { role: 'user', content: input };
    const currentMessages = [...messages, userMessage];

    updateChatMessages(activeChatId, currentMessages);
    setInput('');
    setLoading(true);
    setError(null);
    setStreamingContent('');

    let accumulatedContent = '';
    const chatId = activeChatId;

    await sendMessageStream(
      currentMessages,
      (chunk) => {
        accumulatedContent += chunk;
        setStreamingContent(accumulatedContent);
      },
      () => {
        if (accumulatedContent) {
          const assistantMessage: Message = {
            role: 'assistant',
            content: accumulatedContent
          };
          updateChatMessages(chatId, (prevMessages: Message[]) => [...prevMessages, assistantMessage]);
        }
        setStreamingContent('');
        setLoading(false);
      },
      (error) => {
        console.error('Ошибка:', error);
        setError(error.message);
        setStreamingContent('');
        setLoading(false);
      }
    );
  }, [input, loading, activeChatId, messages, updateChatMessages]);

  const handleStopGeneration = useCallback(() => {
    stopGeneration();
    if (streamingContent && activeChatId) {
      const assistantMessage: Message = {
        role: 'assistant',
        content: streamingContent
      };
      updateChatMessages(activeChatId, (prevMessages: Message[]) => [...prevMessages, assistantMessage]);
    }
    setStreamingContent('');
    setLoading(false);
  }, [streamingContent, activeChatId, updateChatMessages]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Текст скопирован в буфер обмена!');
  };

  if (!activeChatId || !activeChat) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <button onClick={() => createNewChat()} style={{ padding: '12px 24px', fontSize: '16px' }}>
          + Создать первый чат
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Sidebar />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '20px',
          backgroundColor: '#fafafa'
        }}>
          {error && (
            <div style={{ backgroundColor: '#ffebee', color: '#c62828', padding: '10px', borderRadius: '8px', marginBottom: '10px' }}>
               {error}
            </div>
          )}

          {messages.map((msg, idx) => (
            <div
              key={idx}
              style={{
                marginBottom: '15px',
                padding: '12px',
                borderRadius: '8px',
                backgroundColor: msg.role === 'user' ? '#e3f2fd' : '#ffffff',
                textAlign: msg.role === 'user' ? 'right' : 'left',
                border: msg.role === 'assistant' ? '1px solid #e0e0e0' : 'none',
              }}
            >
              <strong>{msg.role === 'user' ? '👤 Вы' : ' GigaChat'}:</strong>
              {msg.role === 'assistant' ? (
                <>
                  <MarkdownRenderer content={msg.content} />
                  <button
                    onClick={() => copyToClipboard(msg.content)}
                    style={{
                      marginTop: '8px',
                      padding: '4px 8px',
                      fontSize: '12px',
                      backgroundColor: '#f0f0f0',
                      border: '1px solid #ccc',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  >
                     Копировать
                  </button>
                </>
              ) : (
                <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
              )}
            </div>
          ))}

          {loading && streamingContent && (
            <div
              style={{
                marginBottom: '15px',
                padding: '12px',
                borderRadius: '8px',
                backgroundColor: '#ffffff',
                border: '1px solid #e0e0e0',
              }}
            >
              <strong> GigaChat:</strong>
              <MarkdownRenderer content={streamingContent + ' ▊'} />
            </div>
          )}

          {loading && !streamingContent && (
            <div style={{ textAlign: 'center', color: '#666', fontStyle: 'italic' }}>
               GigaChat печатает
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div style={{ padding: '20px', borderTop: '1px solid #e0e0e0', backgroundColor: 'white' }}>
          <div style={{ display: 'flex', gap: '10px' }}>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && !loading && handleSend()}
              placeholder="Введите сообщение... Поддерживается Markdown"
              disabled={loading}
              style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #ccc', resize: 'vertical', fontFamily: 'inherit' }}
            />
            {loading ? (
              <button
                onClick={handleStopGeneration}
                style={{ padding: '10px 20px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
              >
                 Остановить
              </button>
            ) : (
              <button
                onClick={handleSend}
                disabled={loading}
                style={{ padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
              >
                Отправить
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <ChatsProvider>
      <ChatApp />
    </ChatsProvider>
  );
}

export default App;