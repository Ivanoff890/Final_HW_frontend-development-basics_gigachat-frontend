import React, { useState } from 'react';
import { useChats } from '../contexts/ChatsContext';

const Sidebar: React.FC = () => {
  const {
    filteredChats,
    activeChatId,
    setActiveChatId,
    createNewChat,
    deleteChat,
    renameChat,
    searchQuery,
    setSearchQuery
  } = useChats();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const startRename = (chat: { id: string; title: string }) => {
    setEditingId(chat.id);
    setEditTitle(chat.title);
  };

  const finishRename = (id: string) => {
    if (editTitle.trim()) {
      renameChat(id, editTitle.trim());
    }
    setEditingId(null);
    setEditTitle('');
  };

  return (
    <div style={{
      width: '280px',
      backgroundColor: '#f5f5f5',
      borderRight: '1px solid #e0e0e0',
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      overflow: 'hidden',
    }}>
      {/* Кнопка нового чата */}
      <div style={{ padding: '16px' }}>
        <button
          onClick={() => createNewChat()}
          style={{
            width: '100%',
            padding: '12px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 'bold',
          }}
        >
          + Новый чат
        </button>
      </div>

      {/* Поиск */}
      <div style={{ padding: '0 16px 16px 16px' }}>
        <input
          type="text"
          placeholder=" Поиск чатов..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            padding: '8px 12px',
            border: '1px solid #ddd',
            borderRadius: '8px',
            fontSize: '14px',
            boxSizing: 'border-box',
          }}
        />
      </div>

      {/* Список чатов */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 8px' }}>
        {filteredChats.map(chat => (
          <div
            key={chat.id}
            style={{
              padding: '12px',
              marginBottom: '4px',
              borderRadius: '8px',
              cursor: 'pointer',
              backgroundColor: activeChatId === chat.id ? '#e3f2fd' : 'transparent',
              transition: 'background-color 0.2s',
            }}
            onClick={() => setActiveChatId(chat.id)}
          >
            {editingId === chat.id ? (
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onBlur={() => finishRename(chat.id)}
                onKeyDown={(e) => e.key === 'Enter' && finishRename(chat.id)}
                autoFocus
                style={{
                  width: '100%',
                  padding: '4px',
                  fontSize: '14px',
                  border: '1px solid #007bff',
                  borderRadius: '4px',
                }}
              />
            ) : (
              <div>
                <div style={{ fontWeight: 500, fontSize: '14px', marginBottom: '4px', wordBreak: 'break-word' }}>
                  {chat.title}
                </div>
                <div style={{ fontSize: '11px', color: '#888', marginBottom: '8px' }}>
                  {new Date(chat.createdAt).toLocaleDateString()}
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={(e) => { e.stopPropagation(); startRename(chat); }}
                    style={{ fontSize: '11px', padding: '2px 6px', cursor: 'pointer', backgroundColor: '#fff', border: '1px solid #ccc', borderRadius: '4px' }}
                  >
                     Ред.
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); deleteChat(chat.id); }}
                    style={{ fontSize: '11px', padding: '2px 6px', cursor: 'pointer', backgroundColor: '#fff', border: '1px solid #ccc', borderRadius: '4px', color: '#d32f2f' }}
                  >
                    🗑️ Удалить
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;