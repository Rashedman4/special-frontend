import { AppSidebar } from "@/components/app-sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { CreatePostForm } from "@/components/create-post-form";
import { PostsList } from "@/components/posts-list";
import { apiFetch } from "@/lib/api";
import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";

export default function Dashboard({ user, onLogout }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const savedUser = localStorage.getItem("user");
  const currentUser = user || (savedUser ? JSON.parse(savedUser) : null);

  const fetchPosts = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const data = await apiFetch(`/api/posts?user_id=${currentUser.id}`);
      setPosts(Array.isArray(data?.posts) ? data.posts : []);
    } catch (err) {
      console.error("Failed to fetch posts:", err);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [currentUser?.id]);

  if (!currentUser) return <Navigate to="/auth/login" replace />;

  return (
    <SidebarProvider>
      <AppSidebar
        user={currentUser}
        isAdmin={currentUser?.role === "admin"}
        onSignOut={onLogout}
      />

      <SidebarInset>
        <div className="flex flex-col flex-1">
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <h1 className="text-xl font-semibold">Home Feed</h1>
          </header>

          <div className="flex-1 overflow-auto">
            <div className="max-w-2xl mx-auto p-4 md:p-6 space-y-6">
              <CreatePostForm
                userId={currentUser.id}
                onPostCreated={fetchPosts}
              />
              {loading ? (
                <div className="text-sm text-muted-foreground">Loading...</div>
              ) : (
                <PostsList
                  posts={posts}
                  currentUserId={currentUser.id}
                  onPostDeleted={() => fetchPosts()}
                />
              )}
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
