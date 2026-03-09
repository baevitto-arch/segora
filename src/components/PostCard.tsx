"use client";

import { Heart, MessageCircle, Repeat2, Share2, Flag } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

interface PostCardProps {
  post: {
    id: string;
    title: string;
    description: string;
    images: string[];
    price?: number;
    budget?: number;
    createdAt: Date;
    author: { name: string; username: string; avatar?: string; role: string };
  };
}

export function PostCard({ post }: PostCardProps) {
  return (
    <div className="bg-white dark:bg-dark-surface rounded-xl shadow-sm border border-light-border dark:border-dark-border p-4 hover:shadow-md transition">
      <div className="flex items-start space-x-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-primary-200 dark:bg-primary-800 flex items-center justify-center text-primary-700 dark:text-primary-300 font-semibold">
          {post.author.name.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-gray-900 dark:text-dark-text">{post.author.name}</span>
            <span className="text-gray-500 dark:text-dark-textMuted text-sm">@{post.author.username}</span>
            <span className={(post.author.role === "SELLER" ? "bg-green-100 text-green-700 " : "bg-blue-100 text-blue-700 ") + "px-2 py-0.5 rounded-full text-xs font-medium"}>{post.author.role === "SELLER" ? "🟢 Seller" : "🔵 Buyer"}</span>
          </div>
          <p className="text-gray-500 dark:text-dark-textMuted text-sm">{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true, locale: id })}</p>
        </div>
      </div>
      <div className="mb-3">
        <h3 className="font-semibold text-lg text-gray-900 dark:text-dark-text mb-2">{post.title}</h3>
        <p className="text-gray-700 dark:text-dark-textMuted whitespace-pre-line">{post.description}</p>
      </div>
      {post.images && post.images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
          {post.images.map((img: string, idx: number) => (<img key={idx} src={img} alt="Post image" className="w-full h-32 object-cover rounded-lg" />))}
        </div>
      )}
      <div className="flex items-center justify-between pt-3 border-t border-light-border dark:border-dark-border">
        <div className="flex items-center space-x-4">
          <button className="flex items-center space-x-1 text-gray-500 dark:text-dark-textMuted hover:text-red-500 transition"><Heart className="w-5 h-5" /><span className="text-sm">Like</span></button>
          <button className="flex items-center space-x-1 text-gray-500 dark:text-dark-textMuted hover:text-primary-500 transition"><MessageCircle className="w-5 h-5" /><span className="text-sm">Comment</span></button>
          <button className="flex items-center space-x-1 text-gray-500 dark:text-dark-textMuted hover:text-green-500 transition"><Repeat2 className="w-5 h-5" /><span className="text-sm">Repost</span></button>
        </div>
        <div className="flex items-center space-x-2">
          <button className="p-2 text-gray-500 dark:text-dark-textMuted hover:text-primary-500 transition"><Share2 className="w-5 h-5" /></button>
          <button className="p-2 text-gray-500 dark:text-dark-textMuted hover:text-red-500 transition"><Flag className="w-5 h-5" /></button>
        </div>
      </div>
      {(post.price || post.budget) && (
        <div className="mt-3 pt-3 border-t border-light-border dark:border-dark-border">
          <p className="text-primary-500 font-semibold">Rp {(post.price || post.budget)?.toLocaleString("id-ID")}</p>
        </div>
      )}
    </div>
  );
}
