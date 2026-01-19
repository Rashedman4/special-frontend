import { Link, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";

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

import { Trash, Loader2 } from "lucide-react";
import { AppSidebar } from "@/components/app-sidebar";
import { apiFetch } from "@/lib/api";

export default function UsersManagementPage({ onLogout, user: userProps }) {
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

  const [users, setUsers] = useState([]);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    if (!user || user.role !== "admin") return;

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await apiFetch("/api/admin/users", {
          headers: {
            "x-role": user.role,
          },
        });

        setUsers(Array.isArray(data?.users) ? data.users : []);
      } catch (e) {
        setError(e.message || "Failed to load users");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user]);

  const handleDelete = async (id) => {
    if (!user || user.role !== "admin") return;

    setDeletingId(id);
    setError("");

    try {
      await apiFetch(`/api/admin/users/${id}`, {
        method: "DELETE",
        headers: {
          "x-role": user.role,
        },
      });

      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (e) {
      setError(e.message || "Failed to delete user");
    } finally {
      setDeletingId(null);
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
            <h1 className="text-xl font-semibold">Users Management</h1>
          </header>

          <div className="flex-1 overflow-auto">
            <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
              <div className="flex items-center gap-2 border-b">
                <Link
                  to="/admin"
                  className="px-4 py-2 border-b-2 border-transparent text-sm font-medium text-muted-foreground hover:text-foreground hover:border-border"
                >
                  Overview
                </Link>

                <Link
                  to="/admin/users"
                  className="px-4 py-2 border-b-2 border-primary text-sm font-medium text-primary"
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

              <Card>
                <CardHeader>
                  <CardTitle>All Users</CardTitle>
                </CardHeader>

                <CardContent>
                  {loading ? (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading users...
                    </div>
                  ) : error ? (
                    <div className="text-sm text-red-600">{error}</div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Username</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Joined</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>

                      <TableBody>
                        {users.length === 0 ? (
                          <TableRow>
                            <TableCell
                              colSpan={5}
                              className="text-sm text-muted-foreground"
                            >
                              No users found.
                            </TableCell>
                          </TableRow>
                        ) : (
                          users.map((u) => (
                            <TableRow key={u.id}>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  @{u.username}
                                </div>
                              </TableCell>

                              <TableCell>{u.email}</TableCell>

                              <TableCell>
                                <Badge
                                  variant={
                                    u.role === "admin" ? "secondary" : "default"
                                  }
                                >
                                  {u.role || "user"}
                                </Badge>
                              </TableCell>

                              <TableCell>
                                {u.created_at
                                  ? new Date(u.created_at).toLocaleDateString()
                                  : ""}
                              </TableCell>

                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Button
                                    size="sm"
                                    variant="default"
                                    onClick={() => handleDelete(u.id)}
                                    disabled={
                                      deletingId === u.id || u.role === "admin"
                                    }
                                  >
                                    {deletingId === u.id ? (
                                      <>
                                        <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                                        Deleting...
                                      </>
                                    ) : (
                                      <>
                                        <Trash className="w-4 h-4 mr-1" />
                                        Delete
                                      </>
                                    )}
                                  </Button>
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
