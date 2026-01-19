import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  SidebarTrigger,
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Lock, Coins, Loader2 } from "lucide-react";
import { AppSidebar } from "@/components/app-sidebar";
import { apiFetch } from "@/lib/api";

export default function CommunitiesManagementPage({
  onLogout,
  user: userProps,
}) {
  const navigate = useNavigate();

  const savedUser = localStorage.getItem("user");
  const user = userProps || (savedUser ? JSON.parse(savedUser) : null);
  useEffect(() => {
    if (!user) {
      navigate("/login", { replace: true });
      return;
    }
    if (user.role !== "admin") {
      navigate("/dashboard", { replace: true });
    }
  }, [user, navigate]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [communities, setCommunities] = useState([]);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    if (!user || user.role !== "admin") return;

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await apiFetch("/api/admin/community", {
          headers: { "x-role": user.role },
        });

        setCommunities(
          Array.isArray(data?.communities) ? data.communities : [],
        );
      } catch (e) {
        setError(e.message || "Failed to load communities");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user]);

  const updateStatus = async (communityId, nextStatus) => {
    if (!user || user.role !== "admin") return;

    setBusyId(communityId);
    setError("");

    try {
      const res = await apiFetch(`/api/admin/community/${communityId}/status`, {
        method: "PATCH",
        headers: { "x-role": user.role, "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const updated = res?.community;
      if (updated?.id) {
        setCommunities((prev) =>
          prev.map((c) =>
            c.id === communityId ? { ...c, status: nextStatus } : c,
          ),
        );
      }
    } catch (e) {
      setError(e.message || "Failed to update status");
    } finally {
      setBusyId(null);
    }
  };

  if (!user || user.role !== "admin") return null;

  return (
    <SidebarProvider>
      <AppSidebar user={user} isAdmin={true} onSignOut={onLogout} />

      <SidebarInset>
        <div className="flex flex-col flex-1">
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <h1 className="text-xl font-semibold">Community Management</h1>
          </header>

          <div className="flex-1 overflow-auto">
            <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
              {/* Navigation Tabs */}
              <div className="flex items-center gap-2 border-b">
                <Link
                  to="/admin"
                  className="px-4 py-2 border-b-2 border-transparent text-sm font-medium text-muted-foreground hover:text-foreground hover:border-border"
                >
                  Overview
                </Link>

                <Link
                  to="/admin/users"
                  className="px-4 py-2 border-b-2 border-transparent text-sm font-medium text-muted-foreground hover:text-foreground hover:border-border"
                >
                  Users
                </Link>

                <Link
                  to="/admin/communities"
                  className="px-4 py-2 border-b-2 border-primary text-sm font-medium text-primary"
                >
                  Communities
                </Link>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>All Communities</CardTitle>
                </CardHeader>

                <CardContent>
                  {loading ? (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading communities...
                    </div>
                  ) : error ? (
                    <div className="text-sm text-red-600">{error}</div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Community Name</TableHead>
                          <TableHead>Owner</TableHead>
                          <TableHead>Members</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Created</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>

                      <TableBody>
                        {communities.length === 0 ? (
                          <TableRow>
                            <TableCell
                              colSpan={6}
                              className="text-sm text-muted-foreground"
                            >
                              No communities yet.
                            </TableCell>
                          </TableRow>
                        ) : (
                          communities.map((community) => (
                            <TableRow key={community.id}>
                              <TableCell className="font-medium">
                                {community.name}
                              </TableCell>
                              <TableCell>{community.creator_name}</TableCell>
                              <TableCell>
                                {community.members_count ?? 0}
                              </TableCell>

                              <TableCell>
                                <Badge
                                  variant={
                                    community.status === "active"
                                      ? "default"
                                      : community.status === "locked"
                                        ? "destructive"
                                        : "secondary"
                                  }
                                >
                                  {community.status}
                                </Badge>
                              </TableCell>

                              <TableCell>
                                {community.created_at
                                  ? new Date(
                                      community.created_at,
                                    ).toLocaleDateString()
                                  : ""}
                              </TableCell>

                              <TableCell>
                                <div className="flex items-center gap-2">
                                  {community.status === "locked" ? (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      disabled={busyId === community.id}
                                      onClick={() =>
                                        updateStatus(community.id, "active")
                                      }
                                    >
                                      {busyId === community.id ? (
                                        <>
                                          <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                                          Unlocking...
                                        </>
                                      ) : (
                                        <>
                                          <Lock className="w-4 h-4 mr-1" />
                                          Unlock
                                        </>
                                      )}
                                    </Button>
                                  ) : (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      disabled={busyId === community.id}
                                      onClick={() =>
                                        updateStatus(community.id, "locked")
                                      }
                                    >
                                      {busyId === community.id ? (
                                        <>
                                          <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                                          Locking...
                                        </>
                                      ) : (
                                        <>
                                          <Lock className="w-4 h-4 mr-1" />
                                          Lock
                                        </>
                                      )}
                                    </Button>
                                  )}
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
