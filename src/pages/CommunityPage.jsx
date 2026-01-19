// pages/CommunityPage.jsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";

import {
  SidebarTrigger,
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { Users, Lock, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { AppSidebar } from "@/components/app-sidebar";
import { JoinCommunityButton } from "@/components/join-community-button";
import { CreateCommunityContent } from "@/components/create-communnity-content";
import { CommunityContent } from "@/components/community-content";

import { apiFetch } from "@/lib/api";
import { Navigate } from "react-router-dom";

/**
 * Props (from App.jsx routing):
 * - user: { id, username, display_name, avatar_url, ... }
 * - isAdmin?: boolean
 */
export default function CommunityPage({ user, isAdmin = false, onLogout }) {
  const { id } = useParams();

  const savedUser = localStorage.getItem("user");
  const currentUser = user || (savedUser ? JSON.parse(savedUser) : null);
  const currentUserId = currentUser?.id ? Number(currentUser.id) : null;

  const [isLoading, setIsLoading] = useState(true);
  const [community, setCommunity] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [feed, setFeed] = useState({ posts: [], polls: [], events: [] });

  const isMember = Boolean(community?.is_member);

  const communityName = community?.name || "Community";

  const userBalance = useMemo(() => {
    if (wallet && typeof wallet.balance === "number") return wallet.balance;
    if (wallet?.wallet && typeof wallet.wallet.balance === "number")
      return wallet.wallet.balance;
    return 0;
  }, [wallet]);

  const loadCommunityAndWallet = useCallback(async () => {
    if (!id || !currentUserId) return;

    setIsLoading(true);
    try {
      const communityRes = await apiFetch(
        `/api/communities/${id}?user_id=${currentUserId}`,
      );

      const walletRes = await apiFetch(`/api/wallet/${currentUserId}`);

      setCommunity(communityRes?.community ?? null);
      setWallet(walletRes?.wallet ?? walletRes ?? null);
    } catch (err) {
      toast.error("Failed to load community", {
        description: err?.message || "Please try again.",
      });
      setCommunity(null);
      setWallet(null);
    } finally {
      setIsLoading(false);
    }
  }, [id, currentUserId, toast]);

  const loadFeedIfMember = useCallback(async () => {
    if (!id || !currentUserId) return;

    // if not member, clear feed (locked view)
    if (!community?.is_member) {
      setFeed({ posts: [], polls: [], events: [] });
      return;
    }

    try {
      const res = await apiFetch(
        `/api/posts?community_id=${id}&user_id=${currentUserId}&limit=50`,
      );

      const items = Array.isArray(res?.posts) ? res.posts : [];

      setFeed({
        posts: items.filter((x) => x.type === "post"),
        polls: items.filter((x) => x.type === "poll"),
        events: items.filter((x) => x.type === "event"),
      });
    } catch (err) {
      toast({
        title: "Failed to load feed",
        description: err?.message || "Please try again.",
        variant: "destructive",
      });
      setFeed({ posts: [], polls: [], events: [] });
    }
  }, [id, currentUserId, community?.is_member, toast]);

  const handleRefresh = useCallback(async () => {
    await loadCommunityAndWallet();
  }, [loadCommunityAndWallet]);

  useEffect(() => {
    if (!currentUserId) {
      setIsLoading(false);
      return;
    }
    loadCommunityAndWallet();
  }, [currentUserId, loadCommunityAndWallet]);

  // Load feed after community changes
  useEffect(() => {
    if (!currentUserId) return;
    if (!community) return;
    loadFeedIfMember();
  }, [currentUserId, community, loadFeedIfMember]);

  // If user is not logged in, redirect to login
  if (!currentUser) {
    return <Navigate to="/auth/login" replace />;
  }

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
            <h1 className="text-xl font-semibold">{communityName}</h1>
          </header>

          <div className="flex-1 overflow-auto">
            <div className="max-w-3xl mx-auto p-4 md:p-6 space-y-6">
              {/* Loading */}
              {isLoading && (
                <Card>
                  <CardContent className="py-12 flex items-center justify-center gap-2 text-muted-foreground">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading...
                  </CardContent>
                </Card>
              )}

              {/* Not found */}
              {!isLoading && !community && (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground">
                      Community not found.
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Community header + content */}
              {!isLoading && community && (
                <>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex flex-col md:flex-row gap-6">
                        <Avatar className="w-20 h-20">
                          <AvatarImage
                            src="/placeholder.svg"
                            alt={community.name}
                          />
                          <AvatarFallback className="text-2xl">
                            {community.name?.[0] || "C"}
                          </AvatarFallback>
                        </Avatar>

                        <div className="flex-1 space-y-4">
                          <div>
                            <h2 className="text-2xl font-bold">
                              {community.name}
                            </h2>
                            <p className="text-muted-foreground mt-2 leading-relaxed">
                              {community.description}
                            </p>
                          </div>

                          <div className="flex items-center gap-4 text-sm flex-wrap">
                            <div className="flex items-center gap-1">
                              <Users className="w-4 h-4 text-muted-foreground" />
                              <span className="font-medium">
                                {community.members_count}
                              </span>
                              <span className="text-muted-foreground">
                                members
                              </span>
                            </div>

                            {community.min_credits_required > 0 && (
                              <Badge variant="secondary" className="text-sm">
                                <Lock className="w-3 h-3 mr-1" />
                                {community.min_credits_required} credits
                                required
                              </Badge>
                            )}
                          </div>

                          <JoinCommunityButton
                            communityId={id}
                            userId={currentUserId}
                            isMember={isMember}
                            communityName={community.name}
                            minCreditsRequired={community.min_credits_required}
                            userBalance={userBalance}
                            onRefresh={handleRefresh}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {isMember ? (
                    <div className="space-y-6">
                      <CreateCommunityContent
                        userId={currentUserId}
                        communityId={id}
                        onCreated={handleRefresh}
                      />

                      <CommunityContent
                        posts={feed.posts}
                        polls={feed.polls}
                        events={feed.events}
                        currentUserId={currentUserId}
                        onChanged={handleRefresh}
                      />
                    </div>
                  ) : (
                    <Card>
                      <CardContent className="py-12 text-center">
                        <p className="text-lg font-medium mb-2">
                          Join to see posts
                        </p>
                        <p className="text-muted-foreground">
                          You need to be a member to view community posts
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
