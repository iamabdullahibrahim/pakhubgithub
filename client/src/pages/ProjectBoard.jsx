import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { projects as projectsApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function ProjectBoard() {
  const { owner, name, projectId } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [board, setBoard] = useState(null);
  const [columns, setColumns] = useState([]);
  const [cards, setCards] = useState({});
  const [loading, setLoading] = useState(true);
  const [dragCard, setDragCard] = useState(null);
  const [newCardText, setNewCardText] = useState({});

  const load = async () => {
    try {
      const res = await projectsApi.get(owner, name, projectId);
      setBoard(res.data.board);
      setColumns(res.data.columns);
      const grouped = {};
      for (const card of res.data.cards) {
        if (!grouped[card.column_id]) grouped[card.column_id] = [];
        grouped[card.column_id].push(card);
      }
      setCards(grouped);
    } catch {} finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [owner, name, projectId]);

  const addCard = async (columnId) => {
    if (!newCardText[columnId]?.trim()) return;
    try {
      const res = await projectsApi.createCard(owner, name, projectId, { column_id: columnId, content: newCardText[columnId] });
      setCards((prev) => ({ ...prev, [columnId]: [...(prev[columnId] || []), res.data.card] }));
      setNewCardText((prev) => ({ ...prev, [columnId]: '' }));
      addToast?.('Card added', 'success');
    } catch { addToast?.('Error', 'error'); }
  };

  const moveCard = async (cardId, toColumnId) => {
    try {
      await projectsApi.updateCard(owner, name, projectId, cardId, { column_id: toColumnId });
      load();
    } catch {}
  };

  const deleteCard = async (cardId) => {
    try { await projectsApi.deleteCard(owner, name, projectId, cardId); load(); } catch {}
  };

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-6"><div className="h-8 bg-gray-100 dark:bg-dark-800 rounded w-64 animate-pulse mb-6" /><div className="grid grid-cols-3 gap-4">{[...Array(3)].map((_, i) => <div key={i} className="h-96 bg-gray-100 dark:bg-dark-800 rounded-xl animate-pulse" />)}</div></div>;
  if (!board) return <div className="text-center py-20 text-gray-400">Board not found</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center space-x-3 mb-6">
          <span className="text-lg">🇵🇰</span>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-dark-100">{board.name}</h1>
            <p className="text-xs text-gray-500 dark:text-dark-400">{owner}/{name} · {board.description}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {columns.map((col) => (
            <div key={col.id} className="bg-gray-50 dark:bg-dark-800/50 rounded-xl p-3 min-h-[400px]"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); const cardId = parseInt(e.dataTransfer.getData('cardId')); if (cardId) moveCard(cardId, col.id); }}>
              <div className="flex items-center justify-between mb-3 px-2">
                <h3 className="text-xs font-semibold text-gray-500 dark:text-dark-400 uppercase tracking-wider">{col.name}</h3>
                <span className="text-xs text-gray-400 dark:text-dark-500">{(cards[col.id] || []).length}</span>
              </div>

              <div className="space-y-2 min-h-[200px]">
                {(cards[col.id] || []).map((card) => (
                  <motion.div key={card.id} layoutId={`card-${card.id}`}
                    draggable
                    onDragStart={() => setDragCard(card.id)}
                    className="card p-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        {card.issue_title ? (
                          <p className="text-sm font-medium text-blue-600 dark:text-blue-400">{card.issue_title}</p>
                        ) : (
                          <p className="text-sm text-gray-700 dark:text-dark-200">{card.content}</p>
                        )}
                      </div>
                      {user && (
                        <button onClick={() => deleteCard(card.id)}
                          className="text-xs text-gray-400 hover:text-red-500 ml-2">✕</button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>

              {user && (
                <div className="mt-3 flex space-x-2">
                  <input type="text" value={newCardText[col.id] || ''} onChange={(e) => setNewCardText((prev) => ({ ...prev, [col.id]: e.target.value }))}
                    placeholder="Add a card..."
                    className="flex-1 px-3 py-1.5 bg-white dark:bg-dark-700 border border-gray-200 dark:border-dark-600 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-green-500"
                    onKeyDown={(e) => e.key === 'Enter' && addCard(col.id)} />
                  <button onClick={() => addCard(col.id)} className="px-2 py-1.5 bg-green-600 text-white rounded-lg text-xs">+</button>
                </div>
              )}
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
