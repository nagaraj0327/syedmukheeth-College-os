"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { toast } from "sonner";
import {
  Plus,
  Pencil,
  Trash2,
  KeyRound,
  Check,
  X,
  Inbox,
  Loader2,
  Save,
} from "lucide-react";

import { api, ApiError } from "@/lib/api-client";
import { useAdminAuth } from "@/components/admin/auth-provider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";

type Role = "STUDENT" | "FACULTY" | "HOD" | "PLACEMENT_OFFICER" | "ADMIN";

type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
};

const ROLES: { value: Role; label: string }[] = [
  { value: "STUDENT", label: "Student" },
  { value: "FACULTY", label: "Faculty" },
  { value: "HOD", label: "Head of Department" },
  { value: "PLACEMENT_OFFICER", label: "Placement Officer" },
  { value: "ADMIN", label: "Administrator" },
];

const roleLabel = (role: Role) => ROLES.find((r) => r.value === role)?.label ?? role;

function formatDate(value: string | null): string {
  if (!value) return "Never";
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function UsersPage() {
  const { user: currentUser } = useAdminAuth();
  const [users, setUsers] = React.useState<User[] | null>(null);
  const [editing, setEditing] = React.useState<User | "new" | null>(null);
  const [resetting, setResetting] = React.useState<User | null>(null);
  const [toDelete, setToDelete] = React.useState<User | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const load = React.useCallback(async () => {
    try {
      const res = await api.get<{ data: User[] }>("/api/admin/users");
      setUsers(res.data);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to load users");
      setUsers([]);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api.del(`/api/admin/users/${toDelete.id}`);
      toast.success(`${toDelete.name} removed`);
      setToDelete(null);
      load();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to delete user");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Users &amp; access</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create and manage staff and student logins, assign roles, and reset passwords.
          </p>
        </div>
        <Button onClick={() => setEditing("new")}>
          <Plus className="size-4" /> Add user
        </Button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        {users === null ? (
          <div className="flex flex-col gap-3 p-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
              <Inbox className="size-6" />
            </span>
            <h3 className="font-semibold">No users yet</h3>
            <p className="max-w-sm text-sm text-muted-foreground">
              Add your first staff or student account to get started.
            </p>
            <Button size="sm" className="mt-1" onClick={() => setEditing("new")}>
              <Plus className="size-4" /> Add user
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="whitespace-nowrap px-4 py-3 font-semibold">Name</th>
                  <th className="whitespace-nowrap px-4 py-3 font-semibold">Email</th>
                  <th className="whitespace-nowrap px-4 py-3 font-semibold">Role</th>
                  <th className="whitespace-nowrap px-4 py-3 font-semibold">Status</th>
                  <th className="whitespace-nowrap px-4 py-3 font-semibold">Last login</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = currentUser?.id === u.id;
                  return (
                    <tr
                      key={u.id}
                      className="border-b border-border last:border-0 hover:bg-accent/40"
                    >
                      <td className="px-4 py-3 align-middle font-medium">
                        {u.name}
                        {isSelf && (
                          <span className="ml-2 text-xs text-muted-foreground">(you)</span>
                        )}
                      </td>
                      <td className="px-4 py-3 align-middle text-muted-foreground">{u.email}</td>
                      <td className="px-4 py-3 align-middle">
                        <Badge variant={u.role === "ADMIN" ? "default" : "muted"}>
                          {roleLabel(u.role)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 align-middle">
                        {u.isActive ? (
                          <span className="inline-flex items-center gap-1 text-success">
                            <Check className="size-4" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-muted-foreground">
                            <X className="size-4" /> Inactive
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 align-middle text-muted-foreground">
                        {formatDate(u.lastLoginAt)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Edit"
                            onClick={() => setEditing(u)}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Reset password"
                            onClick={() => setResetting(u)}
                          >
                            <KeyRound className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Delete"
                            className="text-muted-foreground hover:text-destructive disabled:opacity-30"
                            disabled={isSelf}
                            title={isSelf ? "You can't delete your own account" : undefined}
                            onClick={() => setToDelete(u)}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <UserFormDialog
          user={editing === "new" ? null : editing}
          isSelf={editing !== "new" && currentUser?.id === editing.id}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}

      {resetting && (
        <ResetPasswordDialog
          user={resetting}
          onClose={() => setResetting(null)}
          onSaved={() => setResetting(null)}
        />
      )}

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete user?"
        description={
          toDelete
            ? `${toDelete.name} will lose access immediately. This can't be undone.`
            : ""
        }
        onConfirm={confirmDelete}
        loading={deleting}
      />
    </div>
  );
}

// --- Dialog shell ------------------------------------------------------------

function DialogShell({
  title,
  description,
  children,
  onClose,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <Dialog.Root open onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[70] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-card p-6 shadow-lift focus:outline-none data-[state=open]:animate-in data-[state=open]:fade-in data-[state=open]:zoom-in-95">
          <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            {description}
          </Dialog.Description>
          <div className="mt-5">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// --- Create / edit form ------------------------------------------------------

function UserFormDialog({
  user,
  isSelf,
  onClose,
  onSaved,
}: {
  user: User | null;
  isSelf: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isNew = user === null;
  const [name, setName] = React.useState(user?.name ?? "");
  const [email, setEmail] = React.useState(user?.email ?? "");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState<Role>(user?.role ?? "STUDENT");
  const [isActive, setIsActive] = React.useState(user?.isActive ?? true);
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isNew) {
        await api.post("/api/admin/users", { name, email, password, role, isActive });
        toast.success("User created");
      } else {
        const payload: Record<string, unknown> = { name, email, role, isActive };
        if (password) payload.password = password;
        await api.put(`/api/admin/users/${user.id}`, payload);
        toast.success("User updated");
      }
      onSaved();
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        toast.error("Please check the highlighted fields");
      } else {
        toast.error(err instanceof ApiError ? err.message : "Something went wrong");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DialogShell
      title={isNew ? "Add user" : "Edit user"}
      description={
        isNew
          ? "Create a login. Staff and students sign in to the portal with these details."
          : "Update this account's details and access."
      }
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2 sm:col-span-2">
          <Label htmlFor="name">
            Full name <span className="text-destructive">*</span>
          </Label>
          <Input id="name" value={name} required onChange={(e) => setName(e.target.value)} />
        </div>

        <div className="flex flex-col gap-2 sm:col-span-2">
          <Label htmlFor="email">
            Email <span className="text-destructive">*</span>
          </Label>
          <Input
            id="email"
            type="email"
            value={email}
            required
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2 sm:col-span-2">
          <Label htmlFor="password">
            {isNew ? "Password" : "New password"}
            {isNew && <span className="text-destructive"> *</span>}
          </Label>
          <Input
            id="password"
            type="password"
            value={password}
            required={isNew}
            minLength={8}
            placeholder={isNew ? "At least 8 characters" : "Leave blank to keep current"}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="role">Role</Label>
          <select
            id="role"
            value={role}
            disabled={isSelf}
            onChange={(e) => setRole(e.target.value as Role)}
            className="h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
          >
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
          {isSelf && (
            <span className="text-xs text-muted-foreground">
              {"You can't change your own role."}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3">
          <div className="flex flex-col">
            <Label htmlFor="isActive">Active</Label>
            <span className="text-xs text-muted-foreground">Can sign in</span>
          </div>
          <Switch
            id="isActive"
            checked={isActive}
            disabled={isSelf}
            onCheckedChange={setIsActive}
          />
        </div>

        <div className="flex items-center gap-3 pt-1 sm:col-span-2">
          <Button type="submit" disabled={submitting}>
            {submitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            {isNew ? "Create user" : "Save changes"}
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </DialogShell>
  );
}

// --- Reset password ----------------------------------------------------------

function ResetPasswordDialog({
  user,
  onClose,
  onSaved,
}: {
  user: User;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [password, setPassword] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post(`/api/admin/users/${user.id}/reset-password`, { password });
      toast.success(`Password reset for ${user.name}`);
      onSaved();
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        toast.error("Password must be at least 8 characters");
      } else {
        toast.error(err instanceof ApiError ? err.message : "Something went wrong");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DialogShell
      title="Reset password"
      description={`Set a new password for ${user.name} (${user.email}).`}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="new-password">New password</Label>
          <Input
            id="new-password"
            type="password"
            value={password}
            required
            minLength={8}
            placeholder="At least 8 characters"
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3 pt-1">
          <Button type="submit" disabled={submitting}>
            {submitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <KeyRound className="size-4" />
            )}
            Reset password
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </DialogShell>
  );
}
