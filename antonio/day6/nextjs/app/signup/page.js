"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const inputClassName =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

const labelClassName = "text-sm font-semibold text-slate-700";

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    const form = event.currentTarget;
    const signupData = Object.fromEntries(new FormData(form).entries());
    const apiUrl = ("http://localhost:3001").replace(/\/$/, "");

    try {
      const response = await fetch(`${apiUrl}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(signupData),
      });
      const result = await response.json();

      if (!response.ok) {
        const message = Array.isArray(result.message) ? result.message.join(" ") : result.message;
        throw new Error(message ?? "Could not create account.");
      }

      form.reset();
      alert("Account created. You can log in now.");
      router.push("/login");
    } catch (requestError) {
      setError(requestError.message ?? "Could not reach the account service.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto flex w-full max-w-5xl flex-col">
        <header className="flex items-center justify-between">
          <Link href="/login" className="text-xl font-extrabold tracking-tight text-red-700">
            Avasia
          </Link>
        </header>

        <section className="mx-auto w-full max-w-2xl py-10 sm:py-14 flex flex-col items-center">
          <div className="mb-6">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Create your account
            </h1>
            <p className="mt-2 text-slate-500">Add your details below to get started with Avasia.</p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-8">
            <form className="space-y-6" onSubmit={handleSubmit}>
              {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
              {success && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</p>}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="full_name" className={labelClassName}>Full name</label>
                  <input className={inputClassName} type="text" id="full_name" name="full_name" placeholder="e.g. Alex Rivera" autoComplete="name" required />
                </div>
                <div>
                  <label htmlFor="nickname" className={labelClassName}>Nickname</label>
                  <input className={inputClassName} type="text" id="nickname" name="nickname" placeholder="What should we call you?" required />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="address" className={labelClassName}>Address</label>
                  <input className={inputClassName} type="text" id="address" name="address" placeholder="Your complete address" autoComplete="street-address" required />
                </div>
                <div>
                  <label htmlFor="birthday" className={labelClassName}>Birthday</label>
                  <input className={inputClassName} type="date" id="birthday" name="birthday" required />
                </div>
                <div>
                  <label htmlFor="contact_no" className={labelClassName}>Contact number</label>
                  <input className={inputClassName} type="tel" id="contact_no" name="contact_no" placeholder="e.g. 09123456789" autoComplete="tel" required />
                </div>
                <div>
                  <label htmlFor="username" className={labelClassName}>Username</label>
                  <input className={inputClassName} type="text" id="username" name="username" placeholder="Choose a username" autoComplete="username" required />
                </div>
                <div>
                  <label htmlFor="email" className={labelClassName}>Email</label>
                  <input className={inputClassName} type="email" id="email" name="email" placeholder="you@example.com" autoComplete="email" required />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="password" className={labelClassName}>Password</label>
                  <input className={inputClassName} type="password" id="password" name="password" placeholder="At least 12 characters" autoComplete="new-password" minLength={12} maxLength={128} required />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-wait disabled:opacity-60 sm:w-auto sm:min-w-44"
              >
                {isSubmitting ? "Creating account…" : "Create account"}
              </button>
            </form>

            <p className="mt-6 border-t border-slate-100 pt-5 text-sm text-slate-500">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-blue-700 hover:text-blue-800">
                Log in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
