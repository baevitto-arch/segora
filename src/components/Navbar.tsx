"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Bell, MessageCircle, PlusSquare, User, Search, LogOut } from "lucide-react";

export function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white dark:bg-dark-surface border-b border-light-border dark:border-dark-border z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="text-2xl font-bold text-primary-500">Segora</Link>

          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Cari postingan, user, atau kategori..."
                className="w-full pl-10 pr-4 py-2 bg-light-surface dark:bg-dark-bg border border-light-border dark:border-dark-border rounded-full focus:outline-none focus:ring-2 focus:ring-primary-300 dark:text-dark-text"
              />
            </div>
          </div>

          {session ? (
            <div className="flex items-center space-x-4">
              <Link href="/explore" className="p-2 hover:bg-light-surface dark:hover:bg-dark-bg rounded-full">
                <Search className="w-6 h-6 text-gray-600 dark:text-dark-textMuted" />
              </Link>
              <Link href="/chat" className="p-2 hover:bg-light-surface dark:hover:bg-dark-bg rounded-full">
                <MessageCircle className="w-6 h-6 text-gray-600 dark:text-dark-textMuted" />
              </Link>
              <Link href="/notifications" className="p-2 hover:bg-light-surface dark:hover:bg-dark-bg rounded-full">
                <Bell className="w-6 h-6 text-gray-600 dark:text-dark-textMuted" />
              </Link>
              <Link href="/create" className="p-2 hover:bg-light-surface dark:hover:bg-dark-bg rounded-full">
                <PlusSquare className="w-6 h-6 text-primary-500" />
              </Link>
              <Link href="/profile" className="p-2 hover:bg-light-surface dark:hover:bg-dark-bg rounded-full">
                <User className="w-6 h-6 text-gray-600 dark:text-dark-textMuted" />
              </Link>
              <button onClick={() => signOut()} className="p-2 hover:bg-light-surface dark:hover:bg-dark-bg rounded-full">
                <LogOut className="w-6 h-6 text-gray-600 dark:text-dark-textMuted" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-4">
              <Link href="/login" className="text-primary-500 hover:underline">Login</Link>
              <Link href="/register" className="bg-primary-400 text-white px-4 py-2 rounded-lg hover:bg-primary-500">Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
