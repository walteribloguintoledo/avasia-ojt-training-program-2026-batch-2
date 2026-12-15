"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const API_URL = ("http://localhost:3001").replace(/\/$/, "");
const editableFieldIds = [
  "full_name",
  "nickname",
  "address",
  "birthday",
  "contact_no",
  "password",
];

async function readResponse(response, fallbackMessage) {
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = Array.isArray(result.message)
      ? result.message.join(" ")
      : result.message;
    throw new Error(message || fallbackMessage);
  }
  return result;
}

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadUser() {
      try {
        const response = await fetch(`${API_URL}/users/me`, {
          credentials: "include",
        });

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        const result = await readResponse(response, "Could not load your account information.");
        if (!cancelled) {
          setUser(result.user);
          setEditForm(result.user);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError.message || "Could not connect to the server.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadUser();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleLogout() {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } finally {
      router.replace("/login");
    }
  }

  function handleFieldChange(event) {
    const { name, value } = event.target;
    setEditForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSave(event) {
    event.preventDefault();
    setError("");
    setIsSaving(true);

    try {
      const profile = Object.fromEntries(
        editableFieldIds.map((field) => [field, editForm[field]]),
      );
      const response = await fetch(`${API_URL}/users/me`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(profile),
      });
      const result = await readResponse(response, "Could not save your profile.");
      setUser(result.user);
      setEditForm(result.user);
      setIsEditing(false);
      if (result.passwordChanged) {
        alert("Password changed. Please log in again with your new password.");
        router.replace("/login");
        return;
      }
      alert("Your information has been updated.");
    } catch (saveError) {
      setError(saveError.message || "Could not connect to the server.");
    } finally {
      setIsSaving(false);
    }
  }

  function handleCancelEdit() {
    setEditForm(user ?? {});
    setIsEditing(false);
    setError("");
  }

  async function handleDeactivate() {
    const confirmed = window.confirm(
      "Deactivate your account? You will be signed out and will not be able to log in while it is deactivated.",
    );
    if (!confirmed) return;

    setError("");
    setIsDeactivating(true);
    try {
      const response = await fetch(`${API_URL}/users/me/deactivate`, {
        method: "PATCH",
        credentials: "include",
      });
      await readResponse(response, "Could not deactivate your account.");
      alert("Account has been deactivated. Redirecting to Login");
      router.replace("/login");
    } catch (deactivateError) {
      setError(deactivateError.message || "Could not connect to the server.");
    } finally {
      setIsDeactivating(false);
    }
  }

  const profileFields = user
    ? [
        { id: "full_name", label: "Full name", value: user.full_name },
        { id: "nickname", label: "Nickname", value: user.nickname },
        { id: "address", label: "Address", value: user.address, wide: true },
        { id: "birthday", label: "Birthday", value: user.birthday },
        { id: "contact_no", label: "Contact number", value: user.contact_no },
        { id: "username", label: "Username", value: user.username },
        { id: "email", label: "Email", value: user.email },
        ...(isEditing ? [{ id: "password", label: "Password", value: "", wide: false }] : []),
      ]
    : [];
  const initials = user?.full_name
    ?.split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-5xl">
        <header className="flex items-center justify-between">
          <Link href="/home" className="text-xl font-extrabold tracking-tight text-red-700">
            Avasia
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-white hover:text-blue-700"
          >
            Log out
          </button>
        </header>

        <section className="mx-auto max-w-4xl py-10 sm:py-14">
          <div className="mb-6">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              {isLoading ? "Loading your account…" : user ? `Welcome, ${user.nickname || user.full_name}` : "Your account"}
            </h1>
            <p className="mt-2 text-slate-500">View and manage your account information.</p>
          </div>

          {error && (
            <p role="alert" className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="mb-5 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
              {notice}
            </p>
          )}

          {!isLoading && user && (
            <section
              aria-labelledby="profile-heading"
              className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xl shadow-slate-200/60"
            >
              <div className="flex flex-col gap-4 border-b border-slate-100 bg-gradient-to-r from-blue-50 to-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                <div className="flex items-center gap-4">
                  <div
                    aria-hidden="true"
                    className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-lg font-bold text-white shadow-lg shadow-blue-600/20"
                  >
                    {initials || "?"}
                  </div>
                  <div>
                    <h2 id="profile-heading" className="text-xl font-bold text-slate-900">
                      Your profile
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">Account information and contact details</p>
                  </div>
                </div>
                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditForm({ ...user, password: "" });
                      setError("");
                      setNotice("");
                      setIsEditing(true);
                    }}
                    className="rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50"
                  >
                    Edit information
                  </button>
                )}
              </div>

              <form onSubmit={handleSave} className="p-6 sm:p-8">
                <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
                  {profileFields.map((field) => (
                    <div key={field.id} className={field.wide ? "sm:col-span-2" : ""}>
                      <label htmlFor={field.id} className="text-sm font-semibold text-slate-700">
                        {field.label}
                      </label>
                      <input
                        id={field.id}
                        name={field.id}
                        type={
                          field.id === "birthday"
                            ? "date"
                            : field.id === "email"
                              ? "email"
                              : field.id === "password"
                                ? "password"
                                : "text"
                        }
                        value={editForm[field.id] ?? ""}
                        onChange={handleFieldChange}
                        readOnly={!isEditing || field.id === "username" || field.id === "email"}
                        required={isEditing && field.id !== "username" && field.id !== "email" && field.id !== "password"}
                        minLength={field.id === "password" ? 12 : undefined}
                        maxLength={field.id === "password" ? 128 : field.id === "full_name" ? 120 : field.id === "nickname" ? 60 : field.id === "address" ? 300 : field.id === "contact_no" ? 30 : undefined}
                        placeholder={field.id === "password" ? "Leave blank to keep your current password" : undefined}
                        autoComplete={field.id === "password" ? "new-password" : undefined}
                        className={`mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none ${
                          isEditing && field.id !== "username" && field.id !== "email"
                            ? "bg-white text-slate-900 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                            : "bg-slate-50 text-slate-600"
                        }`}
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  {isEditing ? (
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      disabled={isSaving}
                      className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-60"
                    >
                      Cancel
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleDeactivate}
                      disabled={isDeactivating}
                      className="rounded-xl px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                    >
                      {isDeactivating ? "Deactivating…" : "Deactivate account"}
                    </button>
                  )}

                  {isEditing && (
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-wait disabled:opacity-60"
                    >
                      {isSaving ? "Saving…" : "Save changes"}
                    </button>
                  )}
                </div>
              </form>
            </section>
          )}

        </section>
      </div>
    </main>
  );
}
