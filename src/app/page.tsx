"use client";

import { Navbar } from "@/components/Navbar";
import { PostCard } from "@/components/PostCard";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("foryou");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") {
      fetchPosts();
    }
  }, [status, activeTab]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/posts?tab=" + activeTab);
      const data = await res.json();
      setPosts(data.posts || []);
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading" || status === "unauthenticated") {
    return null;
  }

  return (
    <div className="min-h-screen bg-light-bg dark:bg-dark-bg">
      <Navbar />
      <main className="pt-16">
        <div className="max-w-2xl mx-auto">
          <div className="sticky top-16 bg-light-bg/80 dark:bg-dark-bg/80 backdrop-blur-sm z-40 border-b border-light-border dark:border-dark-border">
            <div className="flex">
              <button onClick={() => setActiveTab("foryou")} className={"flex-1 py-4 text-center font-medium transition " + (activeTab === "foryou" ? "text-primary-500 border-b-2 border-primary-500" : "text-gray-500 dark:text-dark-textMuted hover:bg-light-surface dark:hover:bg-dark-surface")}>For You</button>
              <button onClick={() => setActiveTab("following")} className={"flex-1 py-4 text-center font-medium transition " + (activeTab === "following" ? "text-primary-500 border-b-2 border-primary-500" : "text-gray-500 dark:text-dark-textMuted hover:bg-light-surface dark:hover:bg-dark-surface")}>Following</button>
            </div>
          </div>
          <div className="p-4 space-y-4">
            {loading ? (
              <div className="text-center py-8 text-gray-500 dark:text-dark-textMuted">Loading posts...</div>
            ) : posts.length > 0 ? (
              posts.map((post: any) => (<PostCard key={post.id} post={post} />))
            ) : (
              <div className="text-center py-8 text-gray-500 dark:text-dark-textMuted">No posts yet. Be the first to post!</div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
