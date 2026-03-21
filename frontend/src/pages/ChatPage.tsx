import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { chatApi } from '../services';
import { useAuthStore } from '../stores/authStore';
import socketService from '../services/socket';
import {
  Send, ArrowLeft, Image, MoreVertical, Pin, Reply, Copy,
  Trash2, ChevronDown, ExternalLink, Check, CheckCheck,
  ChevronUp, X, MessageCircle, Zap
} from 'lucide-react';
import toast from 'react-hot-toast';

// ─── Utils ────────────────────────────────────────────────────────────────────

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

function formatDateLabel(dateStr: string) {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return 'Hari ini';
  if (d.toDateString() === yesterday.toDateString()) return 'Kemarin';
  return d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

function isSameDay(a: string, b: string) {
  return new Date(a).toDateString() === new Date(b).toDateString();
}

function highlightContent(text: string): React.ReactNode {
  // Highlight nominal uang → kuning; kata deal/sepakat → hijau
  const moneyPattern = /(?:Rp\.?\s?[\d.,]+(?:rb|ribu|k|jt|juta)?|[\d]+\s?(?:rb|ribu|k|jt|juta))/gi;
  const dealPattern = /\b(deal|sepakat|oke fix|setuju|transfer ke|rekening|no rek|nomor rekening)\b/gi;

  const segments: { text: string; highlight: 'money' | 'deal' | 'none' }[] = [];
  let lastIndex = 0;
  const combined = new RegExp(`(${moneyPattern.source}|${dealPattern.source})`, 'gi');
  let match;

  combined.lastIndex = 0;
  while ((match = combined.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, match.index), highlight: 'none' });
    }
    const isDeal = dealPattern.test(match[0]);
    dealPattern.lastIndex = 0;
    const isMoney = moneyPattern.test(match[0]);
    moneyPattern.lastIndex = 0;
    segments.push({ text: match[0], highlight: isDeal ? 'deal' : isMoney ? 'money' : 'none' });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), highlight: 'none' });
  }

  if (segments.length === 0) return text;

  return (
    <>
      {segments.map((seg, i) => {
        if (seg.highlight === 'money') return <mark key={i} className="bg-yellow-200 dark:bg-yellow-900 rounded px-0.5">{seg.text}</mark>;
        if (seg.highlight === 'deal') return <mark key={i} className="bg-green-200 dark:bg-green-900 rounded px-0.5">{seg.text}</mark>;
        return <span key={i}>{seg.text}</span>;
      })}
    </>
  );
}

const MESSAGE_TEMPLATES = [
  '🤔 Saya tertarik, berapa harga finalnya?',
  '📍 Bisa COD di mana dan kapan?',
  '✅ Oke deal! Sepakat harga berapa?',
  '📦 Barang sudah saya kirim/berikan',
  '🎉 Barang sudah saya terima, terima kasih!',
  '❌ Maaf, saya batalkan transaksi ini',
];

// ─── Context Card Component ───────────────────────────────────────────────────

function PostContextCard({ post, isCollapsed, onToggle }: {
  post: any; isCollapsed: boolean; onToggle: () => void;
}) {
  if (!post) return null;

  const isCompleted = post.status === 'SOLD' || post.status === 'INACTIVE';
  const isDeleted = post.status === 'DELETED';

  if (isDeleted) {
    return (
      <div className="bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-2 text-sm text-gray-500 dark:text-gray-400 italic">
        📭 Postingan telah dihapus
      </div>
    );
  }

  if (isCollapsed) {
    return (
      <button
        onClick={onToggle}
        className="w-full bg-indigo-50 dark:bg-indigo-950 border-b border-indigo-100 dark:border-indigo-900 px-4 py-2 flex items-center gap-2 text-sm text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors"
      >
        {post.images?.[0] && (
          <img src={post.images[0]} className="w-6 h-6 rounded object-cover" alt="" loading="lazy" decoding="async" />
        )}
        <span className="font-medium truncate flex-1 text-left">{post.title}</span>
        <ChevronDown className="w-4 h-4 shrink-0" />
      </button>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 border-b-2 border-indigo-200 dark:border-indigo-800 shadow-sm relative">
      {isCompleted && (
        <div className="absolute inset-0 bg-white/80 dark:bg-gray-900/80 z-10 flex items-center justify-center rounded-sm">
          <div className="flex items-center gap-2 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 px-3 py-1.5 rounded-full text-sm font-semibold">
            <Check className="w-4 h-4" /> Transaksi Selesai ✅
          </div>
        </div>
      )}
      <div className="flex items-start gap-3 px-4 py-3">
        {/* Product thumbnail */}
        <div className="w-14 h-14 rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-700 shrink-0">
          {post.images?.[0] ? (
            <img src={post.images[0]} alt={post.title} className="w-full h-full object-cover" loading="lazy" decoding="async" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <MessageCircle className="w-6 h-6 text-gray-400" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${post.type === 'JUAL'
              ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
              : 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
              }`}>
              {post.type === 'JUAL' ? '🏷️ Dijual' : '🔍 Dicari'}
            </span>
            {post.condition && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                {post.condition === 'BARU' ? 'Baru' : post.condition === 'BEKAS_LAYAK' ? 'Bekas Layak' : 'Bekas Rusak'}
              </span>
            )}
          </div>

          <h3 className="font-semibold text-gray-900 dark:text-white text-sm leading-tight line-clamp-1">
            {post.title}
          </h3>

          <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
            {post.type === 'JUAL'
              ? post.price === null ? 'Dapat Dinegosiasi' : `Rp ${Number(post.price).toLocaleString('id-ID')}`
              : post.price === null ? 'Budget Fleksibel' : `Budget: Rp ${Number(post.price).toLocaleString('id-ID')}`
            }
          </p>

          {post.user && (
            <div className="flex items-center gap-1 mt-1">
              <div className="w-4 h-4 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-600">
                {post.user.avatar ? (
                  <img src={post.user.avatar} className="w-full h-full object-cover" alt="" loading="lazy" decoding="async" />
                ) : (
                  <span className="flex items-center justify-center text-xs">{post.user.fullName?.[0]}</span>
                )}
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">{post.user.fullName}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <a
            href={`/post/${post.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline px-2 py-1 rounded bg-indigo-50 dark:bg-indigo-900"
          >
            <ExternalLink className="w-3 h-3" />
            Lihat
          </a>
          <button
            onClick={onToggle}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-gray-400"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Message Bubble ───────────────────────────────────────────────────────────

function MessageBubble({
  message, isMine, onReply, onPin, onDelete, onCopy,
  currentUserId, showAvatar, sender,
}: {
  message: any; isMine: boolean;
  onReply: (msg: any) => void;
  onPin: (msg: any) => void;
  onDelete: (msg: any) => void;
  onCopy: (text: string) => void;
  currentUserId: string;
  showAvatar: boolean;
  sender: any;
}) {
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);
  const canDelete = isMine && new Date(message.createdAt) > fiveMinAgo && !message.isDeleted;
  const isRead = message.readBy?.some((id: string) => id !== currentUserId);

  if (message.isDeleted) {
    return (
      <div className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
        <span className="text-xs italic text-gray-400 dark:text-gray-500 px-3 py-1.5">
          🚫 Pesan ini telah dihapus
        </span>
      </div>
    );
  }

  return (
    <div className={`flex gap-2 group ${isMine ? 'justify-end' : 'justify-start'}`}>
      {/* Avatar (lawan bicara, kiri) */}
      {!isMine && (
        <div className="w-7 h-7 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-600 shrink-0 self-end">
          {showAvatar && sender?.avatar ? (
            <img src={sender.avatar} alt="" className="w-full h-full object-cover" loading="lazy" decoding="async" />
          ) : showAvatar ? (
            <span className="flex items-center justify-center h-full text-xs font-medium">
              {sender?.fullName?.[0]}
            </span>
          ) : null}
        </div>
      )}

      <div className={`max-w-[72%] ${isMine ? 'items-end' : 'items-start'} flex flex-col`}>
        {/* Reply preview */}
        {message.replyTo && !message.replyTo.isDeleted && (
          <div className={`text-xs px-3 py-1.5 mb-1 rounded-lg border-l-4 border-indigo-400 bg-indigo-50 dark:bg-indigo-950 text-gray-600 dark:text-gray-300 max-w-full`}>
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">
              {message.replyTo.sender?.fullName}
            </span>
            <p className="truncate">{message.replyTo.content}</p>
          </div>
        )}

        {/* Bubble */}
        <div className="relative">
          <div
            className={`rounded-2xl px-4 py-2.5 relative ${isMine
              ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-br-sm'
              : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm rounded-bl-sm border border-gray-100 dark:border-gray-600'
              }`}
          >
            {/* Image */}
            {message.type === 'IMAGE' && message.mediaUrl && (
              <img
                src={message.mediaUrl}
                alt="Foto"
                loading="lazy"
                decoding="async"
                className="rounded-lg max-w-full mb-2 cursor-pointer max-h-64 object-cover"
                onClick={() => window.open(message.mediaUrl, '_blank')}
              />
            )}

            {/* Text content */}
            {message.content && message.type !== 'IMAGE' && (
              <p className="break-words text-sm leading-relaxed">
                {isMine ? message.content : highlightContent(message.content)}
              </p>
            )}

            {/* Only image, show caption if any */}
            {message.type === 'IMAGE' && message.content !== message.mediaUrl && (
              <p className="text-xs break-words">{message.content}</p>
            )}

            {/* Timestamp + read receipt */}
            <div className={`flex items-center gap-1 mt-1 ${isMine ? 'justify-end' : 'justify-start'}`}>
              <span className={`text-xs ${isMine ? 'text-indigo-100' : 'text-gray-400 dark:text-gray-500'}`}>
                {formatTime(message.createdAt)}
              </span>
              {isMine && (
                isRead
                  ? <CheckCheck className="w-3.5 h-3.5 text-blue-300" />
                  : <Check className="w-3.5 h-3.5 text-indigo-200" />
              )}
              {message.isPinned && <Pin className="w-3 h-3 text-yellow-300" />}
            </div>
          </div>

          {/* Context menu button */}
          <button
            onClick={() => setShowMenu(v => !v)}
            className={`absolute top-1 ${isMine ? '-left-8' : '-right-8'} opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-full bg-white dark:bg-gray-700 shadow text-gray-500 z-10`}
          >
            <MoreVertical className="w-3.5 h-3.5" />
          </button>

          {showMenu && (
            <div
              ref={menuRef}
              className={`absolute top-8 ${isMine ? 'right-0' : 'left-0'} z-20 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl shadow-lg min-w-[160px] py-1`}
            >
              <button onClick={() => { onReply(message); setShowMenu(false); }} className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
                <Reply className="w-4 h-4" /> Balas
              </button>
              <button onClick={() => { onCopy(message.content); setShowMenu(false); }} className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
                <Copy className="w-4 h-4" /> Salin Teks
              </button>
              <button onClick={() => { onPin(message); setShowMenu(false); }} className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
                <Pin className="w-4 h-4" /> {message.isPinned ? 'Batal Pin' : 'Pin Pesan'}
              </button>
              {canDelete && (
                <button onClick={() => { onDelete(message); setShowMenu(false); }} className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                  <Trash2 className="w-4 h-4" /> Hapus
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Spacer for my messages */}
      {isMine && <div className="w-7" />}
    </div>
  );
}

// ─── Main ChatPage ─────────────────────────────────────────────────────────────

export default function ChatPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore((state: any) => state);
  const queryClient = useQueryClient();

  // State
  const [messageText, setMessageText] = useState('');
  const [replyTo, setReplyTo] = useState<any>(null);
  const [isContextCollapsed, setIsContextCollapsed] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [isTyping, setIsTyping] = useState(false); // am I typing
  const [otherTyping, setOtherTyping] = useState(false); // is the other person typing
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [messages, setMessages] = useState<any[]>([]);
  const [imagePreview, setImagePreview] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isNearBottomRef = useRef(true);

  // Queries
  const { data: roomData } = useQuery({
    queryKey: ['chatRoom', roomId],
    queryFn: () => chatApi.getRoom(roomId!),
    enabled: !!roomId,
  });

  const { data: messagesData } = useQuery({
    queryKey: ['messages', roomId],
    queryFn: () => chatApi.getMessages(roomId!),
    enabled: !!roomId,
    staleTime: 0,
  });

  const { data: pinnedData, refetch: refetchPinned } = useQuery({
    queryKey: ['pinnedMessages', roomId],
    queryFn: () => chatApi.getPinnedMessages(roomId!),
    enabled: !!roomId,
  });

  // Sync messages from query to state
  useEffect(() => {
    if (messagesData?.data) {
      setMessages(messagesData.data);
    }
  }, [messagesData]);

  // Mutations
  const sendMutation = useMutation({
    mutationFn: ({ content, type, mediaUrl, replyToId }: any) =>
      chatApi.sendMessage(roomId!, content, type, mediaUrl, undefined, replyToId),
    onSuccess: (data) => {
      if (data?.data) {
        setMessages(prev => {
          // avoid duplicate
          if (prev.find(m => m.id === data.data.id)) return prev;
          return [...prev, data.data];
        });
      }
      setMessageText('');
      setReplyTo(null);
      setImagePreview(null);
      scrollToBottom();
    },
    onError: () => toast.error('Gagal mengirim pesan'),
  });

  const pinMutation = useMutation({
    mutationFn: (messageId: string) => chatApi.pinMessage(roomId!, messageId),
    onSuccess: () => {
      refetchPinned();
      queryClient.invalidateQueries({ queryKey: ['messages', roomId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (messageId: string) => chatApi.deleteMessage(messageId),
    onSuccess: (_, messageId) => {
      setMessages(prev => prev.map(m =>
        m.id === messageId ? { ...m, isDeleted: true, content: 'Pesan ini telah dihapus' } : m
      ));
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Gagal menghapus'),
  });

  // Socket setup
  useEffect(() => {
    if (!user) return;
    socketService.connect(user.id);
    return () => { /* don't disconnect on unmount */ };
  }, [user]);

  useEffect(() => {
    if (!roomId) return;
    socketService.joinRoom(roomId);

    const handleNewMessage = (msg: any) => {
      setMessages(prev => {
        if (prev.find(m => m.id === msg.id)) return prev;
        const updated = [...prev, msg];
        if (!isNearBottomRef.current) {
          setUnreadCount(c => c + 1);
          setShowScrollBtn(true);
        } else {
          setTimeout(scrollToBottom, 50);
          // Mark as read
          chatApi.markAsRead(roomId);
        }
        return updated;
      });
    };

    const handleMsgDeleted = ({ messageId }: { messageId: string }) => {
      setMessages(prev => prev.map(m =>
        m.id === messageId ? { ...m, isDeleted: true, content: 'Pesan ini telah dihapus' } : m
      ));
    };

    const handleMsgPinned = ({ message: pinned, action }: any) => {
      setMessages(prev => prev.map(m =>
        m.id === pinned.id ? { ...m, isPinned: action === 'pin', pinnedAt: pinned.pinnedAt } : m
      ));
      refetchPinned();
    };

    const handleTyping = ({ userId }: { userId: string }) => {
      if (userId !== user?.id) setOtherTyping(true);
    };

    const handleStopTyping = ({ userId }: { userId: string }) => {
      if (userId !== user?.id) setOtherTyping(false);
    };

    const handleMessagesRead = ({ userId: readerId }: { userId: string }) => {
      if (readerId !== user?.id) {
        setMessages(prev => prev.map(m =>
          m.senderId === user?.id && !m.readBy?.includes(readerId)
            ? { ...m, readBy: [...(m.readBy || []), readerId] }
            : m
        ));
      }
    };

    (socketService as any).socket?.on('new_message', handleNewMessage);
    (socketService as any).socket?.on('message_deleted', handleMsgDeleted);
    (socketService as any).socket?.on('message_pinned', handleMsgPinned);
    (socketService as any).socket?.on('user_typing', handleTyping);
    (socketService as any).socket?.on('user_stop_typing', handleStopTyping);
    (socketService as any).socket?.on('messages_read', handleMessagesRead);

    // Mark as read on open
    chatApi.markAsRead(roomId);

    return () => {
      socketService.leaveRoom(roomId);
      (socketService as any).socket?.off('new_message', handleNewMessage);
      (socketService as any).socket?.off('message_deleted', handleMsgDeleted);
      (socketService as any).socket?.off('message_pinned', handleMsgPinned);
      (socketService as any).socket?.off('user_typing', handleTyping);
      (socketService as any).socket?.off('user_stop_typing', handleStopTyping);
      (socketService as any).socket?.off('messages_read', handleMessagesRead);
    };
  }, [roomId, user?.id]);

  // Scroll tracking
  const handleScroll = useCallback(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    const distFromBottom = container.scrollHeight - container.scrollTop - container.clientHeight;
    isNearBottomRef.current = distFromBottom < 100;
    if (isNearBottomRef.current) {
      setShowScrollBtn(false);
      setUnreadCount(0);
    } else {
      setShowScrollBtn(distFromBottom > 300);
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    setShowScrollBtn(false);
    setUnreadCount(0);
    if (roomId) chatApi.markAsRead(roomId);
  };

  // Auto scroll for initial load
  useEffect(() => {
    if (messagesData?.data?.length) {
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
      }, 100);
    }
  }, [messagesData]);

  // Typing emit
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessageText(e.target.value);
    if (!isTyping) {
      setIsTyping(true);
      (socketService as any).socket?.emit('typing', { roomId, userId: user?.id });
    }
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      setIsTyping(false);
      (socketService as any).socket?.emit('stop_typing', { roomId, userId: user?.id });
    }, 2000);
  };

  // Send
  const handleSend = () => {
    const trimmed = messageText.trim();
    if (!trimmed && !imagePreview) return;
    if (!roomId) return;

    if (imagePreview) {
      // Upload image flow
      handleImageUpload(imagePreview);
    } else {
      sendMutation.mutate({
        content: trimmed,
        type: 'TEXT',
        replyToId: replyTo?.id || undefined,
      });
    }

    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    setIsTyping(false);
    (socketService as any).socket?.emit('stop_typing', { roomId, userId: user?.id });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    try {
      const { createClient } = await import('@insforge/sdk');
      const supabase = createClient({
        baseUrl: import.meta.env.VITE_SUPABASE_URL,
        anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY
      });
      const ext = file.name.split('.').pop();
      const fileName = `chat/${roomId}/${Date.now()}.${ext}`;
      const { error } = await supabase.storage
        .from('segora-uploads')
        .upload(fileName, file);
      if (error) throw error;
      const mediaUrl = supabase.storage.from('segora-uploads').getPublicUrl(fileName);

      sendMutation.mutate({
        content: messageText.trim() || mediaUrl,
        type: 'IMAGE',
        mediaUrl,
        replyToId: replyTo?.id || undefined,
      });
    } catch {
      toast.error('Gagal upload foto');
    } finally {
      setUploading(false);
      setImagePreview(null);
    }
  };

  const room = roomData?.data;
  const pinnedMessages: any[] = pinnedData?.data || [];

  const otherParticipant = room?.participants?.find(
    (p: any) => p.userId !== user?.id
  );

  // Determine contextual label (Penjual / Pembeli)
  const post = room?.post;
  let otherLabel = '';
  if (post) {
    const isPostOwner = post.user?.id === otherParticipant?.userId;
    if (post.type === 'JUAL') {
      otherLabel = isPostOwner ? '(Penjual)' : '(Pembeli)';
    } else {
      otherLabel = isPostOwner ? '(Pembeli)' : '(Penjual)';
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden">
      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/chat')}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center overflow-hidden">
                {otherParticipant?.user.avatar ? (
                  <img src={otherParticipant.user.avatar} alt="" className="w-full h-full object-cover" loading="lazy" decoding="async" />
                ) : (
                  <span className="text-lg font-medium">{otherParticipant?.user.fullName?.[0]}</span>
                )}
              </div>
              {/* Online dot (static for now) */}
              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white dark:border-gray-800" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-white leading-tight">
                {otherParticipant?.user.fullName}
                {otherLabel && (
                  <span className="ml-1 text-xs text-gray-500 dark:text-gray-400 font-normal">{otherLabel}</span>
                )}
              </h2>
              {otherTyping ? (
                <p className="text-xs text-green-500 dark:text-green-400 animate-pulse">sedang mengetik...</p>
              ) : (
                <p className="text-xs text-gray-500 dark:text-gray-400">Online</p>
              )}
            </div>
          </div>

          {/* Menu ⋮ */}
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full">
            <MoreVertical className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>
      </div>

      {/* ── Post Context Card ────────────────────────────────────────── */}
      {post && (
        <PostContextCard
          post={post}
          isCollapsed={isContextCollapsed}
          onToggle={() => setIsContextCollapsed(v => !v)}
        />
      )}

      {/* ── Pinned Messages ──────────────────────────────────────────── */}
      {pinnedMessages.length > 0 && (
        <div className="bg-yellow-50 dark:bg-yellow-950 border-b border-yellow-200 dark:border-yellow-800 px-4 py-2 space-y-1">
          {pinnedMessages.map((pm: any) => (
            <div
              key={pm.id}
              className="flex items-center gap-2 text-xs text-yellow-800 dark:text-yellow-200 cursor-pointer hover:underline"
              onClick={() => {
                const el = document.getElementById(`msg-${pm.id}`);
                el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
            >
              <Pin className="w-3 h-3 shrink-0" />
              <span className="font-medium">{pm.sender?.fullName}:</span>
              <span className="truncate">{pm.content}</span>
            </div>
          ))}
        </div>
      )}

      {/* ── Messages Area ────────────────────────────────────────────── */}
      <div
        ref={messagesContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 py-4"
      >
        <div className="max-w-4xl mx-auto space-y-1">
          {messages.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-3">💬</div>
              <p className="text-gray-500 dark:text-gray-400">Belum ada pesan. Mulai percakapan! 👋</p>
            </div>
          ) : (
            messages.map((message: any, idx: number) => {
              const isMine = message.senderId === user?.id;
              const prevMessage = messages[idx - 1];
              const showDateSeparator = !prevMessage || !isSameDay(prevMessage.createdAt, message.createdAt);
              const showAvatar = !prevMessage || prevMessage.senderId !== message.senderId;

              return (
                <div key={message.id} id={`msg-${message.id}`}>
                  {showDateSeparator && (
                    <div className="flex items-center gap-3 my-4">
                      <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                      <span className="text-xs text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-gray-900 px-3 py-0.5 rounded-full">
                        {formatDateLabel(message.createdAt)}
                      </span>
                      <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                    </div>
                  )}
                  <div className={showAvatar ? 'mt-3' : 'mt-0.5'}>
                    <MessageBubble
                      message={message}
                      isMine={isMine}
                      currentUserId={user?.id}
                      showAvatar={showAvatar}
                      sender={message.sender}
                      onReply={(msg) => setReplyTo(msg)}
                      onPin={(msg) => pinMutation.mutate(msg.id)}
                      onDelete={(msg) => deleteMutation.mutate(msg.id)}
                      onCopy={(text) => {
                        navigator.clipboard.writeText(text);
                        toast.success('Teks disalin');
                      }}
                    />
                  </div>
                </div>
              );
            })
          )}

          {/* Typing indicator */}
          {otherTyping && (
            <div className="flex items-center gap-2 px-2 py-1">
              <div className="flex gap-1">
                {[0, 0.2, 0.4].map((delay, i) => (
                  <span
                    key={i}
                    className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: `${delay}s` }}
                  />
                ))}
              </div>
              <span className="text-xs text-gray-400">
                {otherParticipant?.user.fullName} sedang mengetik...
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* ── Scroll to Bottom Button ──────────────────────────────────── */}
      {showScrollBtn && (
        <button
          onClick={scrollToBottom}
          className="fixed bottom-24 right-6 z-40 bg-indigo-600 text-white rounded-full shadow-lg p-2 flex items-center gap-1"
        >
          <ChevronDown className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="text-xs font-bold">{unreadCount} baru</span>
          )}
        </button>
      )}

      {/* ── Image Preview Bar ────────────────────────────────────────── */}
      {imagePreview && (
        <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-4 py-2 flex items-center gap-3">
          <img
            src={URL.createObjectURL(imagePreview)}
            alt="Preview"
            className="w-14 h-14 rounded-lg object-cover border"
          />
          <span className="text-sm text-gray-600 dark:text-gray-400 flex-1 truncate">{imagePreview.name}</span>
          <button onClick={() => setImagePreview(null)} className="p-1 text-gray-400 hover:text-red-500">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── Reply Bar ───────────────────────────────────────────────── */}
      {replyTo && (
        <div className="bg-indigo-50 dark:bg-indigo-950 border-t border-indigo-200 dark:border-indigo-800 px-4 py-2 flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{replyTo.sender?.fullName}</p>
            <p className="text-xs text-gray-600 dark:text-gray-300 truncate">{replyTo.content}</p>
          </div>
          <button onClick={() => setReplyTo(null)} className="p-1 text-gray-400 hover:text-red-500 shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── Template Picker ──────────────────────────────────────────── */}
      {showTemplates && (
        <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-4 py-3">
          <div className="flex flex-wrap gap-2">
            {MESSAGE_TEMPLATES.map((t, i) => (
              <button
                key={i}
                onClick={() => { setMessageText(t); setShowTemplates(false); }}
                className="text-xs bg-gray-100 dark:bg-gray-700 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-gray-700 dark:text-gray-300 rounded-full px-3 py-1.5 transition-colors"
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Input Area ──────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
        <div className="max-w-4xl mx-auto px-3 py-2.5">
          <div className="flex items-end gap-2">
            {/* Template button */}
            <button
              onClick={() => setShowTemplates(v => !v)}
              className={`p-2 rounded-full transition-colors shrink-0 ${showTemplates
                ? 'bg-indigo-100 dark:bg-indigo-900 text-indigo-600'
                : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500'
                }`}
              title="Template Pesan"
            >
              <Zap className="w-5 h-5" />
            </button>

            {/* Image button */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full text-gray-500 shrink-0"
              title="Kirim Foto"
            >
              <Image className="w-5 h-5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setImagePreview(file);
                e.target.value = '';
              }}
            />

            {/* Text input */}
            <div className="flex-1 relative">
              <textarea
                value={messageText}
                onChange={handleTextChange}
                onKeyDown={handleKeyPress}
                placeholder="Tulis pesan..."
                className="w-full bg-gray-100 dark:bg-gray-700 rounded-2xl px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-500 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-400"
                rows={1}
                style={{ minHeight: '44px', maxHeight: '120px' }}
              />
            </div>

            {/* Send button */}
            <button
              onClick={handleSend}
              disabled={(!messageText.trim() && !imagePreview) || sendMutation.isPending || uploading}
              className="p-2.5 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-full hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed shrink-0 transition-all"
            >
              {uploading ? (
                <div className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
