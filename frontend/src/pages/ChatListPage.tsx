import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { chatApi } from '../services';
import { useAuthStore } from '../stores/authStore';
import { MessageSquare, Search, User, ShoppingBag, Search as SearchIcon } from 'lucide-react';
import { formatRelativeTime } from '../utils';

export default function ChatListPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore((state: any) => state);
  const [searchTerm, setSearchTerm] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['chatRooms'],
    queryFn: () => chatApi.getRooms(),
    refetchInterval: 5000,
  });

  const rooms = data?.data || [];

  const filteredRooms = rooms.filter((room: any) => {
    const otherParticipant = room.participants?.find(
      (p: any) => p.userId !== user?.id
    );
    const nameMatch = otherParticipant?.user.fullName
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());
    const postMatch = room.post?.title
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());
    return nameMatch || postMatch || false;
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Pesan</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Chat dengan pembeli & penjual</p>
        </div>

        {/* Search */}
        <div className="mb-6 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari percakapan atau postingan..."
            className="input-field pl-10"
          />
        </div>

        {/* Chat List */}
        {isLoading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="card p-4 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
              <MessageSquare className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              {searchTerm ? 'Percakapan tidak ditemukan' : 'Belum ada percakapan'}
            </h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              {searchTerm ? 'Coba kata kunci lain' : 'Mulai chat dari halaman detail postingan'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredRooms.map((room: any) => {
              const otherParticipant = room.participants?.find(
                (p: any) => p.userId !== user?.id
              );
              const lastMsg = room.messages?.[0];
              const post = room.post;

              return (
                <div
                  key={room.id}
                  onClick={() => navigate(`/chat/${room.id}`)}
                  className="card p-4 hover:shadow-md transition-all cursor-pointer border border-transparent hover:border-indigo-100 dark:hover:border-indigo-900"
                >
                  <div className="flex items-center gap-3">
                    {/* Avatar */}
                    <div className="relative shrink-0">
                      <div className="w-12 h-12 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center overflow-hidden">
                        {otherParticipant?.user.avatar ? (
                          <img
                            src={otherParticipant.user.avatar}
                            alt={otherParticipant.user.fullName}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User className="w-6 h-6 text-gray-400" />
                        )}
                      </div>
                      {/* Online dot */}
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-800" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                          {otherParticipant?.user.fullName}
                        </h3>
                        {room.lastMessageAt && (
                          <span className="text-xs text-gray-400 dark:text-gray-500 shrink-0 ml-2">
                            {formatRelativeTime(room.lastMessageAt)}
                          </span>
                        )}
                      </div>

                      {/* Post context */}
                      {post && (
                        <div className="flex items-center gap-1 mb-0.5">
                          {post.type === 'JUAL' ? (
                            <ShoppingBag className="w-3 h-3 text-green-500 shrink-0" />
                          ) : (
                            <SearchIcon className="w-3 h-3 text-blue-500 shrink-0" />
                          )}
                          <span className={`text-xs font-medium truncate ${post.type === 'JUAL'
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-blue-600 dark:text-blue-400'
                            }`}>
                            {post.title}
                          </span>
                        </div>
                      )}

                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                        {lastMsg
                          ? lastMsg.senderId === user?.id
                            ? `Kamu: ${lastMsg.content}`
                            : lastMsg.content
                          : room.lastMessage || 'Belum ada pesan'}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
