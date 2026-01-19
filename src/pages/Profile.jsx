import {
  SidebarTrigger,
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { AppSidebar } from "@/components/app-sidebar";
import { PostsList } from "@/components/posts-list";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export default function Profile({ user, onLogout }) {
  const { username } = useParams();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(null);

  const savedUser = localStorage.getItem("user");
  const currentUser = user || (savedUser ? JSON.parse(savedUser) : null);

  useEffect(() => {
    if (!currentUser) {
      navigate("/auth/login");
      return;
    }

    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError(null);
        setNotFound(false);

        const data = await apiFetch(
          `/api/users/username/${encodeURIComponent(username)}`,
        );
        if (cancelled) return;

        setProfile(data.user);

        const postsRes = await apiFetch(
          `/api/posts?author_id=${data.user.id}&user_id=${currentUser.id}`,
        );
        if (cancelled) return;

        setPosts(postsRes.posts || []);
      } catch (e) {
        if (cancelled) return;
        if (
          String(e.message || "")
            .toLowerCase()
            .includes("not found")
        ) {
          setNotFound(true);
        } else {
          setError(e.message || "Failed to load profile");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [currentUser, username, navigate]);

  if (!currentUser) return null;

  if (loading) {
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
              <h1 className="text-xl font-semibold">Profile</h1>
            </header>
            <div className="flex-1 overflow-auto">
              <div className="max-w-3xl mx-auto p-4 md:p-6">
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground">Loading profile...</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
  }

  if (notFound) {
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
              <h1 className="text-xl font-semibold">Profile</h1>
            </header>

            <div className="flex-1 overflow-auto">
              <div className="max-w-3xl mx-auto p-4 md:p-6">
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground">User not found.</p>
                    <div className="mt-4">
                      <Button
                        asChild
                        variant="outline"
                        className="bg-transparent"
                      >
                        <Link to="/dashboard">Go to Feed</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
  }

  if (error) {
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
              <h1 className="text-xl font-semibold">Profile</h1>
            </header>
            <div className="flex-1 overflow-auto">
              <div className="max-w-3xl mx-auto p-4 md:p-6">
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-destructive">{error}</p>
                    <div className="mt-4">
                      <Button
                        asChild
                        variant="outline"
                        className="bg-transparent"
                      >
                        <Link to="/dashboard">Go to Feed</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
  }

  const isOwnProfile = currentUser.id === profile.id;
  const userPosts = posts;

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
            <h1 className="text-xl font-semibold">Profile</h1>
          </header>

          <div className="flex-1 overflow-auto">
            <div className="max-w-3xl mx-auto p-4 md:p-6 space-y-6">
              {/* Profile Header */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col md:flex-row gap-6">
                    <Avatar className="w-24 h-24">
                      <AvatarImage
                        src={profile.avatar_url || "/placeholder.svg"}
                        alt={profile.display_name}
                      />
                      <AvatarFallback className="text-3xl">
                        {profile.display_name?.[0] || "U"}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 space-y-4">
                      <div>
                        <h2 className="text-2xl font-bold">
                          {profile.display_name}
                        </h2>
                        <p className="text-muted-foreground">
                          @{profile.username}
                        </p>
                      </div>

                      {profile.bio && (
                        <p className="text-base leading-relaxed">
                          {profile.bio}
                        </p>
                      )}

                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>
                            Joined{" "}
                            {formatDistanceToNow(new Date(profile.created_at), {
                              addSuffix: true,
                            })}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-sm">
                          <span className="font-semibold text-foreground">
                            {userPosts.length}
                          </span>{" "}
                          <span className="text-muted-foreground">Posts</span>
                        </div>
                        <div className="text-sm">
                          <span className="font-semibold text-foreground">
                            {profile.wallet_balance ?? 0}
                          </span>{" "}
                          <span className="text-muted-foreground">Tokens</span>
                        </div>
                      </div>

                      {isOwnProfile && (
                        <Button
                          asChild
                          variant="outline"
                          className="bg-transparent"
                        >
                          <Link to="/settings">Edit Profile</Link>
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Posts */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Posts</h3>
                <PostsList
                  posts={userPosts}
                  currentUserId={currentUser.id}
                  onPostDeleted={() => {
                    // Refresh posts after deletion, include user_id to get liked_by_me status
                    apiFetch(
                      `/api/posts?author_id=${profile.id}&user_id=${currentUser.id}`,
                    )
                      .then((res) => setPosts(res.posts || []))
                      .catch(console.error);
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
