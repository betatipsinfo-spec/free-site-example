"use client";

import { useState } from "react";
import {
  Authenticated,
  Unauthenticated,
  useMutation,
  useQuery,
} from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInButton, SignUpButton, UserButton } from "@clerk/clerk-react";
import { useStoreUser } from "./hooks/useStoreUser";
import Dashboard from "./components/Dashboard";

export default function App() {
  const { userId, isLoading } = useStoreUser();
  const [currentView, setCurrentView] = useState<"home" | "dashboard">("home");

  if (currentView === "dashboard") {
    return <Dashboard onBack={() => setCurrentView("home")} />;
  }

  return (
    <>
      <header className="sticky top-0 z-10 bg-light dark:bg-dark p-4 border-b-2 border-slate-200 dark:border-slate-800 flex flex-row justify-between items-center">
        <span className="font-bold">Convex + React + Clerk</span>
        <div className="flex items-center gap-4">
          {userId && (
            <>
              <button
                onClick={() => setCurrentView("dashboard")}
                className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-all shadow-md hover:shadow-lg active:scale-95 cursor-pointer"
              >
                <span>AI Chatbot Dashboard</span>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                </svg>
              </button>
              <span className="text-xs text-slate-500 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700">
                Synced DB ID: {userId}
              </span>
            </>
          )}
          <UserButton />
        </div>
      </header>
      <main className="p-8 flex flex-col gap-16">
        <h1 className="text-4xl font-bold text-center">
          Convex + React + Clerk
        </h1>
        <Authenticated>
          {isLoading ? (
            <div className="mx-auto text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900 dark:border-slate-100 mx-auto mb-4"></div>
              <p className="text-sm text-slate-500">Syncing your account with Convex database...</p>
            </div>
          ) : (
            <Content onNavigateToDashboard={() => setCurrentView("dashboard")} />
          )}
        </Authenticated>
        <Unauthenticated>
          <SignInForm />
        </Unauthenticated>
      </main>
    </>
  );
}

function SignInForm() {
  return (
    <div className="flex flex-col gap-8 w-96 mx-auto">
      <p>Log in to see the numbers</p>
      <SignInButton mode="modal">
        <button className="bg-dark dark:bg-light text-light dark:text-dark text-sm px-4 py-2 rounded-md border-2">
          Sign in
        </button>
      </SignInButton>
      <SignUpButton mode="modal">
        <button className="bg-dark dark:bg-light text-light dark:text-dark text-sm px-4 py-2 rounded-md border-2">
          Sign up
        </button>
      </SignUpButton>
    </div>
  );
}

function Content({
  onNavigateToDashboard,
}: {
  onNavigateToDashboard: () => void;
}) {
  const dbUser = useQuery(api.users.getMe);
  const { viewer, numbers } =
    useQuery(api.myFunctions.listNumbers, {
      count: 10,
    }) ?? {};
  const addNumber = useMutation(api.myFunctions.addNumber);

  if (viewer === undefined || numbers === undefined || dbUser === undefined) {
    return (
      <div className="mx-auto text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900 dark:border-slate-100 mx-auto mb-4"></div>
        <p className="text-sm text-slate-500">Loading your data...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 max-w-lg mx-auto">
      {dbUser && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl flex items-center gap-6 backdrop-blur-sm transition-all hover:shadow-2xl">
          {dbUser.pictureUrl ? (
            <img
              src={dbUser.pictureUrl}
              alt={dbUser.name ?? "User"}
              className="w-16 h-16 rounded-full border-2 border-indigo-500 shadow-md object-cover"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-md">
              {dbUser.name ? dbUser.name[0].toUpperCase() : "U"}
            </div>
          )}
          <div className="flex flex-col min-w-0">
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 truncate">
              {dbUser.name ?? "Anonymous"}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
              {dbUser.email ?? "No email linked"}
            </p>
            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 mt-1 uppercase tracking-wider">
              Convex Verified Account
            </span>
          </div>
        </div>
      )}

      {/* AI Assistant Chatbot Promo Card */}
      <div className="bg-gradient-to-tr from-indigo-500/10 to-purple-600/10 dark:from-indigo-500/5 dark:to-purple-600/5 border border-indigo-100 dark:border-indigo-900/40 rounded-2xl p-6 flex flex-col gap-4 relative overflow-hidden backdrop-blur-sm shadow-md">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xl shadow-md">
            🤖
          </div>
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100">AI Assistant Chatbot</h3>
            <span className="text-[10px] text-indigo-500 font-semibold tracking-wider uppercase">Powered by OpenRouter</span>
          </div>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
          Ask questions, get help, or experiment with our advanced AI chatbot. All conversations are fully persisted inside your Convex database.
        </p>
        <button
          onClick={onNavigateToDashboard}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5 active:scale-95 shadow-md shadow-indigo-100 dark:shadow-none w-full cursor-pointer"
        >
          <span>Open Dashboard Chatbot</span>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
          </svg>
        </button>
      </div>

      <p className="text-slate-600 dark:text-slate-300">
        Welcome <strong className="text-slate-950 dark:text-slate-50">{dbUser?.name ?? viewer ?? "Anonymous"}</strong>! Your user profile has been successfully synchronized and stored in Convex!
      </p>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Click the button below and open this page in another window - this data
        is persisted in the Convex cloud database!
      </p>
      <p>
        <button
          className="bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 text-sm font-semibold px-4 py-2.5 rounded-xl border border-transparent shadow-md transition-all hover:-translate-y-0.5"
          onClick={() => {
            void addNumber({ value: Math.floor(Math.random() * 10) });
          }}
        >
          Add a random number
        </button>
      </p>
      <p>
        Numbers:{" "}
        {numbers?.length === 0
          ? "Click the button!"
          : numbers?.join(", ") ?? "..."}
      </p>
      <p>
        Edit{" "}
        <code className="text-sm font-bold font-mono bg-slate-200 dark:bg-slate-800 px-1 py-0.5 rounded-md">
          convex/myFunctions.ts
        </code>{" "}
        to change your backend
      </p>
      <p>
        Edit{" "}
        <code className="text-sm font-bold font-mono bg-slate-200 dark:bg-slate-800 px-1 py-0.5 rounded-md">
          src/App.tsx
        </code>{" "}
        to change your frontend
      </p>
      <div className="flex flex-col">
        <p className="text-lg font-bold">Useful resources:</p>
        <div className="flex gap-2">
          <div className="flex flex-col gap-2 w-1/2">
            <ResourceCard
              title="Convex docs"
              description="Read comprehensive documentation for all Convex features."
              href="https://docs.convex.dev/home"
            />
            <ResourceCard
              title="Stack articles"
              description="Learn about best practices, use cases, and more from a growing
            collection of articles, videos, and walkthroughs."
              href="https://www.typescriptlang.org/docs/handbook/2/basic-types.html"
            />
          </div>
          <div className="flex flex-col gap-2 w-1/2">
            <ResourceCard
              title="Templates"
              description="Browse our collection of templates to get started quickly."
              href="https://www.convex.dev/templates"
            />
            <ResourceCard
              title="Discord"
              description="Join our developer community to ask questions, trade tips & tricks,
            and show off your projects."
              href="https://www.convex.dev/community"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function ResourceCard({
  title,
  description,
  href,
}: {
  title: string;
  description: string;
  href: string;
}) {
  return (
    <div className="flex flex-col gap-2 bg-slate-200 dark:bg-slate-800 p-4 rounded-md h-28 overflow-auto">
      <a href={href} className="text-sm underline hover:no-underline">
        {title}
      </a>
      <p className="text-xs">{description}</p>
    </div>
  );
}
