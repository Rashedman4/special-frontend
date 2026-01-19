import { useEffect, useMemo, useState } from "react";
import {
  SidebarTrigger,
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, MessageSquare, Building2, Coins, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { AppSidebar } from "@/components/app-sidebar";
import { apiFetch } from "@/lib/api";

export default function AdminPage({ onLogout, userProps }) {
  const navigate = useNavigate();

  const savedUser = localStorage.getItem("user");
  const user = userProps || (savedUser ? JSON.parse(savedUser) : null);
  // Block non-admin access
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

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPosts: 0,
    totalCommunities: 0,
    totalTransactions: 0,
  });

  const [recentUsers, setRecentUsers] = useState([]);
  const [recentCommunities, setRecentCommunities] = useState([]);

  // Fetch overview from backend using apiFetch
  useEffect(() => {
    if (!user || user.role !== "admin") return;

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await apiFetch("/api/admin/overview", {
          headers: {
            "x-role": user.role, // adminAuth middleware reads this
          },
        });

        setStats(data?.stats || {});
        setRecentUsers(
          Array.isArray(data?.recentUsers) ? data.recentUsers : [],
        );
        setRecentCommunities(
          Array.isArray(data?.recentCommunities) ? data.recentCommunities : [],
        );
      } catch (e) {
        setError(e.message || "Failed to load admin overview");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user]);

  // While redirecting
  if (!user || user.role !== "admin") return null;

  return (
    <SidebarProvider>
      <AppSidebar user={user} isAdmin={true} onSignOut={onLogout} />

      <SidebarInset>
        <div className="flex flex-col flex-1">
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <h1 className="text-xl font-semibold">Admin Dashboard</h1>
          </header>

          <div className="flex-1 overflow-auto">
            <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
              <div className="flex items-center gap-2 border-b">
                <Link
                  to="/admin"
                  className="px-4 py-2 border-b-2 border-primary text-sm font-medium text-primary"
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
                  className="px-4 py-2 border-b-2 border-transparent text-sm font-medium text-muted-foreground hover:text-foreground hover:border-border"
                >
                  Communities
                </Link>
              </div>

              {loading ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading admin overview...
                </div>
              ) : error ? (
                <div className="text-sm text-red-600">{error}</div>
              ) : (
                <>
                  {/* Stats Cards */}
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                          Total Users
                        </CardTitle>
                        <Users className="w-4 h-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                          {stats.totalUsers ?? 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Registered users
                        </p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                          Total Posts
                        </CardTitle>
                        <MessageSquare className="w-4 h-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                          {stats.totalPosts ?? 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Posts created
                        </p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                          Communities
                        </CardTitle>
                        <Building2 className="w-4 h-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                          {stats.totalCommunities ?? 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Active communities
                        </p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                          Transactions
                        </CardTitle>
                        <Coins className="w-4 h-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                          {stats.totalTransactions ?? 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Token transactions
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Recent Activity */}
                  <div className="grid gap-6 lg:grid-cols-2">
                    {/* Recent Users */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Recent Users</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {recentUsers.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                              No users yet.
                            </p>
                          ) : (
                            recentUsers.map((u) => (
                              <div
                                key={u.id}
                                className="flex items-center justify-between"
                              >
                                <div>
                                  <p className="font-medium">
                                    {u.display_name || "Unknown"}
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    @{u.username}
                                  </p>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  {u.created_at
                                    ? new Date(
                                        u.created_at,
                                      ).toLocaleDateString()
                                    : ""}
                                </p>
                              </div>
                            ))
                          )}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Recent Communities */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Recent Communities</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {recentCommunities.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                              No communities yet.
                            </p>
                          ) : (
                            recentCommunities.map((c) => (
                              <div
                                key={c.id}
                                className="flex items-center justify-between"
                              >
                                <div>
                                  <p className="font-medium">{c.name}</p>
                                  <p className="text-sm text-muted-foreground">
                                    {c.members_count ?? 0} members
                                  </p>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  {c.created_at
                                    ? new Date(
                                        c.created_at,
                                      ).toLocaleDateString()
                                    : ""}
                                </p>
                              </div>
                            ))
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
