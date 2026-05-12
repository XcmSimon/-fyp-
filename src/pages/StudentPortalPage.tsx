import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  ExternalLink,
  LockKeyhole,
  LogOut,
  RotateCcw,
  Trophy,
  X,
} from "lucide-react";
import { Dispatch, FormEvent, ReactNode, SetStateAction, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ShinyText from "../components/ShinyText";
import UnswWordmark from "../components/UnswWordmark";
import { PortalAssignment, PortalReference, macroValues, portalAssignments } from "../data/portal";

type Account = {
  username: string;
  password: string;
  zid: string;
};

type AssignmentProgress = {
  completed: boolean;
  startedAt?: number;
  completedAt?: number;
  hintsUsed: number;
};

type PortalState = {
  account: Account | null;
  loggedIn: boolean;
  campaignStartTime: number | null;
  campaignDeadline: number | null;
  assignments: Record<string, AssignmentProgress>;
  openedReferences: string[];
  assignment3Order: string[];
};

type StaffAction = "resetDemo" | "demoUnlock";

const storageKey = "unswStudentPortalState";
const staffActionPassword = "0513";
const campaignDurationDays = 30;
const campaignDurationMs = campaignDurationDays * 24 * 60 * 60 * 1000;
const campaignStartTimeMs = new Date(2026, 4, 12, 0, 0, 0).getTime();
const campaignDeadlineMs = campaignStartTimeMs + campaignDurationMs;
const defaultAssignment3Order = ["Refine", "Tell", "Hear", "Align", "Explore"];

function createInitialState(): PortalState {
  return {
    account: null,
    loggedIn: false,
    campaignStartTime: campaignStartTimeMs,
    campaignDeadline: campaignDeadlineMs,
    assignments: {},
    openedReferences: [],
    assignment3Order: defaultAssignment3Order,
  };
}

function loadPortalState(): PortalState {
  if (typeof window === "undefined") return createInitialState();

  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return createInitialState();
    const savedState = { ...createInitialState(), ...JSON.parse(raw) };
    return {
      ...savedState,
      campaignStartTime: campaignStartTimeMs,
      campaignDeadline: campaignDeadlineMs,
    };
  } catch {
    return createInitialState();
  }
}

function savePortalState(state: PortalState) {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // Some file:// previews block localStorage. Keep the portal usable without persistence.
  }
}

function clearPortalState() {
  try {
    window.localStorage.removeItem(storageKey);
  } catch {
    // Some file:// previews block localStorage. Reset the in-memory demo state instead.
  }
}

function generateZid() {
  return `z${Math.floor(5000000 + Math.random() * 999999)}`;
}

function formatRemaining(remainingMs: number) {
  const remaining = Math.max(0, remainingMs);
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  return `${days}d ${hours}h ${minutes}m ${seconds}s`;
}

function getCampaignPhase(now: number) {
  if (now < campaignStartTimeMs) return "upcoming";
  if (now > campaignDeadlineMs) return "ended";
  return "active";
}

function formatCampaignCountdown(now: number) {
  const phase = getCampaignPhase(now);
  if (phase === "upcoming") return `Starts in ${formatRemaining(campaignStartTimeMs - now)}`;
  if (phase === "ended") return "Campaign closed";
  return formatRemaining(campaignDeadlineMs - now);
}

function formatDuration(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}m ${seconds.toString().padStart(2, "0")}s`;
}

function formatDateTime(timestamp: number | null) {
  if (!timestamp) return "Pending";
  return new Intl.DateTimeFormat("en-AU", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(timestamp);
}

function formatDateOnly(timestamp: number) {
  return new Intl.DateTimeFormat("en-AU", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(timestamp);
}

function formatCampaignPeriod() {
  return `${formatDateOnly(campaignStartTimeMs)} - ${formatDateOnly(campaignDeadlineMs)}`;
}

function getAssignmentProgress(state: PortalState, id: number): AssignmentProgress {
  return state.assignments[String(id)] ?? { completed: false, hintsUsed: 0 };
}

function isAssignmentUnlocked(state: PortalState, id: number) {
  if (id === 1) return Boolean(state.loggedIn);
  return getAssignmentProgress(state, id - 1).completed;
}

function isCampaignActive(now: number) {
  return getCampaignPhase(now) === "active";
}

function isAssignmentAvailable(state: PortalState, id: number, now: number) {
  return isCampaignActive(now) && isAssignmentUnlocked(state, id);
}

function getAssignmentUnavailableMessage(state: PortalState, id: number, now: number) {
  const phase = getCampaignPhase(now);
  if (phase === "upcoming") {
    return `The campaign opens on ${formatDateTime(campaignStartTimeMs)}. You can still browse the website, but assignment content unlocks during the campaign period.`;
  }
  if (phase === "ended") {
    return `The campaign closed on ${formatDateTime(campaignDeadlineMs)}. The website remains available, but assignment content is no longer open.`;
  }
  if (!isAssignmentUnlocked(state, id)) {
    return `Submit the previous assignment to unlock this task. The same ${campaignDurationDays}-day global DDL is still running.`;
  }
  return "This assignment is not available yet.";
}

function uniqueAdd(values: string[], value: string) {
  return values.includes(value) ? values : [...values, value];
}

export default function StudentPortalPage() {
  const [state, setState] = useState<PortalState>(() => loadPortalState());
  const [now, setNow] = useState(() => Date.now());
  const [staffAction, setStaffAction] = useState<StaffAction | null>(null);
  const [staffPasswordInput, setStaffPasswordInput] = useState("");
  const [staffAccessError, setStaffAccessError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const view = searchParams.get("view") ?? "home";
  const assignmentId = Number(searchParams.get("assignment") ?? "1");

  useEffect(() => {
    if (state.campaignStartTime === campaignStartTimeMs && state.campaignDeadline === campaignDeadlineMs) return;
    setState((current) => ({
      ...current,
      campaignStartTime: campaignStartTimeMs,
      campaignDeadline: campaignDeadlineMs,
    }));
  }, [state.campaignDeadline, state.campaignStartTime]);

  useEffect(() => {
    savePortalState(state);
  }, [state]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const completedCount = useMemo(
    () => portalAssignments.filter((assignment) => getAssignmentProgress(state, assignment.id).completed).length,
    [state],
  );
  const totalHints = useMemo(
    () => Object.values(state.assignments).reduce((total, item) => total + item.hintsUsed, 0),
    [state.assignments],
  );
  const countdown = formatCampaignCountdown(now);

  const go = (nextView: string, nextAssignment?: number) => {
    const params: Record<string, string> = { view: nextView };
    if (nextAssignment) params.assignment = String(nextAssignment);
    setSearchParams(params);
  };

  const register = (username: string, password: string) => {
    setState({
      account: { username, password, zid: generateZid() },
      loggedIn: true,
      campaignStartTime: campaignStartTimeMs,
      campaignDeadline: campaignDeadlineMs,
      assignments: {},
      openedReferences: [],
      assignment3Order: defaultAssignment3Order,
    });
    go("dashboard");
  };

  const login = (username: string, password: string) => {
    if (!state.account || state.account.username !== username || state.account.password !== password) {
      return false;
    }

    setState((current) => ({ ...current, loggedIn: true }));
    go("dashboard");
    return true;
  };

  const logout = () => {
    setState((current) => ({ ...current, loggedIn: false }));
    go("home");
  };

  const resetDemo = () => {
    clearPortalState();
    setState(createInitialState());
    go("home");
  };

  const demoUnlock = () => {
    const start = campaignStartTimeMs + 31 * 60 * 1000;
    const account = state.account ?? { username: "demo.student", password: "demo", zid: "z5482197" };
    const completedAssignments = Object.fromEntries(
      portalAssignments.map((assignment, index) => [
        String(assignment.id),
        {
          completed: true,
          hintsUsed: index === 0 ? 0 : 1,
          startedAt: start + index * 6 * 60 * 1000,
          completedAt: start + (index + 1) * 7 * 60 * 1000,
        },
      ]),
    );

    setState({
      account,
      loggedIn: true,
      campaignStartTime: campaignStartTimeMs,
      campaignDeadline: campaignDeadlineMs,
      assignments: completedAssignments,
      openedReferences: portalAssignments.flatMap((assignment) => assignment.references.slice(0, 2).map((reference) => reference.id)),
      assignment3Order: ["Hear", "Explore", "Align", "Refine", "Tell"],
    });
    go("report");
  };

  const requestStaffAction = (action: StaffAction) => {
    setStaffAction(action);
    setStaffPasswordInput("");
    setStaffAccessError("");
  };

  const closeStaffAccess = () => {
    setStaffAction(null);
    setStaffPasswordInput("");
    setStaffAccessError("");
  };

  const confirmStaffAccess = () => {
    if (!staffAction) return;

    if (staffPasswordInput !== staffActionPassword) {
      setStaffAccessError("Incorrect staff password. No staff action has been applied.");
      return;
    }

    const confirmedAction = staffAction;
    closeStaffAccess();

    if (confirmedAction === "resetDemo") {
      resetDemo();
      return;
    }

    demoUnlock();
  };

  const guardedView = state.loggedIn || view === "home" ? view : "home";

  return (
    <motion.main
      className="min-h-screen bg-[#050504]/45 text-unsw-paper"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24 }}
    >
      <PortalHeader
        loggedIn={state.loggedIn}
        account={state.account}
        onLogin={() => go("home")}
        onLogout={logout}
      />

      {guardedView === "dashboard" ? (
        <DashboardView
          state={state}
          now={now}
          countdown={countdown}
          completedCount={completedCount}
          totalHints={totalHints}
          onReport={() => go("report")}
          onReset={() => requestStaffAction("resetDemo")}
          onDemoUnlock={() => requestStaffAction("demoUnlock")}
        />
      ) : guardedView === "assignment" ? (
        <AssignmentView
          assignment={portalAssignments.find((item) => item.id === assignmentId) ?? portalAssignments[0]}
          state={state}
          setState={setState}
          countdown={countdown}
          now={now}
          onBack={() => go("dashboard")}
          onNext={(id) => go("assignment", id)}
          onReport={() => go("report")}
        />
      ) : guardedView === "report" ? (
        <FinalReportView
          state={state}
          now={now}
          completedCount={completedCount}
          totalHints={totalHints}
          onDashboard={() => go("dashboard")}
          onHome={() => go("home")}
          onReset={() => requestStaffAction("resetDemo")}
        />
      ) : (
        <PortalHomeView
          state={state}
          onRegister={register}
          onLogin={login}
          onDashboard={() => go("dashboard")}
          onDemoUnlock={() => requestStaffAction("demoUnlock")}
        />
      )}
      <StaffAccessModal
        open={staffAction !== null}
        action={staffAction}
        password={staffPasswordInput}
        error={staffAccessError}
        onPasswordChange={setStaffPasswordInput}
        onClose={closeStaffAccess}
        onConfirm={confirmStaffAccess}
      />
    </motion.main>
  );
}

function PortalHeader({
  loggedIn,
  account,
  onLogin,
  onLogout,
}: {
  loggedIn: boolean;
  account: Account | null;
  onLogin: () => void;
  onLogout: () => void;
}) {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-black/70 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8">
        <a
          href="https://www.unsw.edu.au/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-4 text-left"
          aria-label="Visit the UNSW official website"
        >
          <UnswWordmark />
        </a>

        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="hidden rounded-md border border-white/10 px-3 py-2 text-xs font-black uppercase tracking-[0.12em] text-white/60 transition hover:border-white/30 hover:text-white sm:inline-flex"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Proof Wall
          </Link>
          {loggedIn && account ? (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 rounded-md border border-unsw-red/50 bg-unsw-red/10 px-4 py-2 text-sm font-black text-white transition hover:bg-unsw-red/20"
            >
              <LogOut className="h-4 w-4" />
              {account.zid}
            </button>
          ) : (
            <button
              type="button"
              onClick={onLogin}
              className="rounded-md bg-unsw-red px-4 py-2 text-sm font-black text-white shadow-redglow transition hover:brightness-110"
            >
              Student ID Login
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

function PortalHomeView({
  state,
  onRegister,
  onLogin,
  onDashboard,
  onDemoUnlock,
}: {
  state: PortalState;
  onRegister: (username: string, password: string) => void;
  onLogin: (username: string, password: string) => boolean;
  onDashboard: () => void;
  onDemoUnlock: () => void;
}) {
  return (
    <>
      <section
        className="relative min-h-[calc(100vh-5rem)] overflow-hidden bg-[#100807]/54"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(0,0,0,0.72), rgba(0,0,0,0.22), rgba(0,0,0,0.8)), linear-gradient(135deg, rgba(5,5,4,0.72) 0%, rgba(69,19,15,0.46) 48%, rgba(17,17,17,0.7) 100%), url('assets/unsw-campus-hero.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundBlendMode: "normal, normal, overlay",
        }}
      >
        <div className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(255,255,255,0.18)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:38px_38px]" />
        <div className="absolute bottom-0 left-0 right-0 h-44 bg-gradient-to-t from-[#050504] to-transparent" />

        <div className="relative mx-auto grid min-h-[calc(100vh-5rem)] max-w-[1440px] items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1.12fr_0.88fr]">
          <div>
            <p className="mb-5 text-xs font-black uppercase tracking-[0.18em] text-unsw-red">
              UNSW Student ID Portal · FYP Prototype
            </p>
            <PortalVideoFeature />
            <p className="mt-8 max-w-3xl text-xl font-semibold leading-relaxed text-white/70">
              Official on the surface, assignment challenge underneath. Read the micro evidence, solve the student tasks,
              and prove how big reputation is built from small academic details.
            </p>
          </div>

          <PortalLoginCard
            hasAccount={Boolean(state.account)}
            onRegister={onRegister}
            onLogin={onLogin}
            onDashboard={state.loggedIn ? onDashboard : undefined}
            onDemoUnlock={onDemoUnlock}
          />
        </div>
      </section>

      <section className="border-t border-white/10 bg-[#060504]/62 px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-[1320px]">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="text-4xl font-black text-white sm:text-6xl">
                <ShinyText
                  text="Explore UNSW at a Glance"
                  speed={1.8}
                  delay={0}
                  color="#f6f1e8"
                  shineColor="#fff6f2"
                  spread={116}
                />
              </h2>
            </div>
            <p className="max-w-xl text-base font-semibold leading-relaxed text-white/60">
              These official UNSW pathways create the formal university shell around the student challenge experience.
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            {macroValues.map((value) => (
              <a
                key={value.id}
                href={value.href}
                target="_blank"
                rel="noreferrer"
                className="group flex min-h-[310px] flex-col rounded-lg border border-white/10 bg-[#050504]/70 p-6 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] transition hover:-translate-y-1 hover:border-unsw-red/50 hover:bg-[#120908]/74"
              >
                <h3 className="text-2xl font-black text-white">{value.title}</h3>
                <div className="mt-8 h-px w-full bg-white/10" />
                <ul className="mt-8 grid gap-4 text-sm font-semibold leading-snug text-white/70">
                  {value.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="mt-8 text-xs font-semibold leading-relaxed text-white/60">{value.summary}</p>
                <span className="mt-auto inline-flex items-center gap-2 rounded-md border border-unsw-red/45 px-3 py-2 text-xs font-black uppercase tracking-[0.12em] text-unsw-paper transition group-hover:border-unsw-red group-hover:bg-unsw-red/15">
                  View Details
                  <ExternalLink className="h-3.5 w-3.5" />
                </span>
              </a>
            ))}
          </div>

        </div>
      </section>

    </>
  );
}

function PortalVideoFeature() {
  return (
    <div className="relative mx-auto w-full max-w-[820px] lg:mx-0">
      <div className="relative overflow-hidden rounded-lg border border-white/10 bg-black/45 p-3 shadow-[0_30px_90px_rgba(0,0,0,0.48),0_0_0_1px_rgba(239,51,40,0.16)] backdrop-blur-xl">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_10%,rgba(239,51,40,0.2),transparent_40%),linear-gradient(135deg,rgba(255,255,255,0.08),transparent_42%)]" />
        <div className="relative aspect-video overflow-hidden rounded-md border border-white/10 bg-[#050504]">
          <video
            src="assets/portal/student-portal-loop.mp4"
            className="h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label="UNSW Student ID Portal video preview"
          />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.02),rgba(0,0,0,0.18)),linear-gradient(90deg,rgba(0,0,0,0.2),transparent_34%,rgba(0,0,0,0.2))]" />
        </div>
      </div>
    </div>
  );
}

function PortalLoginCard({
  hasAccount,
  onRegister,
  onLogin,
  onDashboard,
  onDemoUnlock,
}: {
  hasAccount: boolean;
  onRegister: (username: string, password: string) => void;
  onLogin: (username: string, password: string) => boolean;
  onDashboard?: () => void;
  onDemoUnlock: () => void;
}) {
  const [username, setUsername] = useState(hasAccount ? "" : "demo.student");
  const [password, setPassword] = useState(hasAccount ? "" : "demo");
  const [error, setError] = useState("");

  const submit = (mode: "register" | "login") => {
    setError("");
    if (!username.trim() || !password.trim()) {
      setError("Please enter both username and password.");
      return;
    }

    if (mode === "register") {
      onRegister(username.trim(), password);
      return;
    }

    const ok = onLogin(username.trim(), password);
    if (!ok) setError("No matching Student ID account found. Create one first, or use your saved credentials.");
  };

  return (
    <aside className="rounded-lg border border-white/10 bg-black/70 p-6 shadow-[0_28px_90px_rgba(0,0,0,0.55),0_0_0_1px_rgba(239,51,40,0.16)] backdrop-blur-2xl">
      <p className="text-xs font-black uppercase tracking-[0.16em] text-unsw-red">UNSW Trial Student Portal</p>
      <h2 className="mt-4 text-4xl font-black leading-tight text-white">Login with your Student ID</h2>
      <p className="mt-3 text-lg font-semibold text-white/60">注册很简单，作业才见真章。</p>

      <form
        className="mt-8 grid gap-4"
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          submit("login");
        }}
      >
        <label className="grid gap-2 text-sm font-bold text-white/70">
          Username
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="rounded-md border border-white/10 bg-white/[0.06] px-4 py-3 text-base font-semibold text-white outline-none transition focus:border-unsw-red/70"
            placeholder="demo.student"
          />
        </label>
        <label className="grid gap-2 text-sm font-bold text-white/70">
          Password
          <input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            type="password"
            className="rounded-md border border-white/10 bg-white/[0.06] px-4 py-3 text-base font-semibold text-white outline-none transition focus:border-unsw-red/70"
            placeholder="demo"
          />
        </label>

        {error ? <p className="rounded-md border border-unsw-red/40 bg-unsw-red/10 p-3 text-sm font-bold text-white">{error}</p> : null}

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => submit("register")}
            className="rounded-md bg-unsw-red px-4 py-3 text-sm font-black uppercase tracking-[0.08em] text-white shadow-redglow transition hover:brightness-110"
          >
            Create Student ID
          </button>
          <button
            type="submit"
            className="rounded-md border border-white/20 bg-white/[0.06] px-4 py-3 text-sm font-black uppercase tracking-[0.08em] text-white transition hover:border-white/30 hover:bg-white/[0.1]"
          >
            Login
          </button>
        </div>
      </form>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
        {onDashboard ? (
          <button type="button" onClick={onDashboard} className="text-sm font-black text-white/75 transition hover:text-white">
            Continue to dashboard
          </button>
        ) : (
          <span className="text-sm font-semibold text-white/40">
            Campaign opens {formatDateOnly(campaignStartTimeMs)} and runs for {campaignDurationDays} days.
          </span>
        )}
        <button type="button" onClick={onDemoUnlock} className="text-xs font-black uppercase tracking-[0.12em] text-white/30 transition hover:text-white/70">
          Demo Unlock
        </button>
      </div>
    </aside>
  );
}

function DashboardView({
  state,
  now,
  countdown,
  completedCount,
  totalHints,
  onReport,
  onReset,
  onDemoUnlock,
}: {
  state: PortalState;
  now: number;
  countdown: string;
  completedCount: number;
  totalHints: number;
  onReport: () => void;
  onReset: () => void;
  onDemoUnlock: () => void;
}) {
  const progressPercent = (completedCount / portalAssignments.length) * 100;
  const campaignPhase = getCampaignPhase(now);
  const campaignOpen = campaignPhase === "active";

  return (
    <section className="min-h-[calc(100vh-5rem)] bg-[#070605]/58 px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-[1320px]">
        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <PortalPanel>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-unsw-red">Student Dashboard</p>
            <h1 className="mt-3 text-4xl font-black text-white sm:text-6xl">Welcome, {state.account?.username}</h1>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Metric label="Student ID" value={state.account?.zid ?? "Pending"} />
              <Metric label="Course" value="UNSW Micro Proof Simulation" />
              <Metric label="Campaign Period" value={formatCampaignPeriod()} />
              <Metric label="Global DDL" value={countdown} pulse />
            </div>
            <div className="mt-8">
              <div className="mb-3 flex items-center justify-between text-sm font-black uppercase tracking-[0.12em] text-white/50">
                <span>Progress</span>
                <span>{completedCount}/4 assignments completed</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full bg-unsw-red"
                  initial={false}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.42 }}
                />
              </div>
            </div>
          </PortalPanel>

          <PortalPanel>
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-unsw-red/10 text-unsw-red">
                <Trophy className="h-6 w-6" />
              </span>
              <div>
                <h2 className="text-2xl font-black text-white">Campaign Reward Module</h2>
                <p className="mt-3 text-base font-semibold leading-relaxed text-white/60">
                  Complete all 4 assignments within the campaign period. Fastest students may be invited to a Sydney study tour.
                </p>
                <p className="mt-4 rounded-md border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-bold text-white/50">
                  Campaign reward demo for FYP presentation.
                </p>
              </div>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-3">
              <Metric label="References Reviewed" value={String(state.openedReferences.length)} />
              <Metric label="Hints Used" value={String(totalHints)} />
            </div>
          </PortalPanel>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-4">
          {portalAssignments.map((assignment) => {
            const progress = getAssignmentProgress(state, assignment.id);
            const sequenceUnlocked = isAssignmentUnlocked(state, assignment.id);
            const available = isAssignmentAvailable(state, assignment.id, now);
            const status = progress.completed
              ? "Submitted"
              : !campaignOpen
                ? campaignPhase === "upcoming"
                  ? "Not Started"
                  : "Closed"
                : sequenceUnlocked
                  ? "Available"
                  : "Locked";
            const actionLabel =
              progress.completed && available
                ? "Review Submission"
                : available
                  ? "Enter Assignment"
                  : campaignPhase === "upcoming"
                    ? "Opens 12 May"
                    : campaignPhase === "ended"
                      ? "Closed"
                      : "Locked";
            const actionClassName = [
              "mt-6 block w-full rounded-md px-4 py-3 text-center text-sm font-black uppercase tracking-[0.08em] transition",
              !available
                ? "border border-white/10 bg-white/[0.02] text-white/30"
                : progress.completed
                  ? "border border-white/20 bg-white/[0.055] text-white hover:border-white/30"
                  : "bg-unsw-red text-white shadow-redglow hover:brightness-110",
            ].join(" ");
            const assignmentHref = `#/portal?view=assignment&assignment=${assignment.id}`;
            return (
              <article
                key={assignment.id}
                className={[
                  "rounded-lg border p-5 transition",
                  available
                    ? "border-white/10 bg-[#050504]/74 hover:-translate-y-1 hover:border-unsw-red/45 hover:bg-[#120908]/78"
                    : "border-white/10 bg-[#050504]/64 opacity-70",
                ].join(" ")}
              >
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.14em] text-unsw-red">
                      Assignment {String(assignment.id).padStart(2, "0")}
                    </p>
                    <h2 className="mt-2 text-2xl font-black leading-tight text-white">{assignment.title}</h2>
                  </div>
                  <StatusBadge status={status} />
                </div>
                <div className="grid gap-2 text-sm font-semibold text-white/60">
                  <p>Difficulty: {assignment.difficulty}</p>
                  <p>Estimated effort: {assignment.effort}</p>
                  <p>DDL: {countdown}</p>
                  <p>Due by: {formatDateTime(state.campaignDeadline)}</p>
                </div>
                {available ? (
                  <a
                    href={assignmentHref}
                    onClick={() => {
                      window.location.hash = assignmentHref;
                    }}
                    className={actionClassName}
                  >
                    {actionLabel}
                  </a>
                ) : (
                  <button type="button" disabled className={actionClassName}>
                    {actionLabel}
                  </button>
                )}
              </article>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap justify-between gap-3">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-2 rounded-md border border-white/10 px-4 py-3 text-sm font-black text-white/60 transition hover:border-unsw-red/50 hover:text-white"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Demo
            </button>
            <button
              type="button"
              onClick={onDemoUnlock}
              className="rounded-md border border-white/10 px-4 py-3 text-sm font-black text-white/30 transition hover:text-white/70"
            >
              Demo Unlock
            </button>
          </div>
          <button
            type="button"
            onClick={onReport}
            disabled={completedCount < 4}
            className="rounded-md bg-unsw-red px-5 py-3 text-sm font-black uppercase tracking-[0.08em] text-white shadow-redglow transition disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/30"
          >
            Final Completion Report
          </button>
        </div>
      </div>
    </section>
  );
}

function AssignmentView({
  assignment,
  state,
  setState,
  countdown,
  now,
  onBack,
  onNext,
  onReport,
}: {
  assignment: PortalAssignment;
  state: PortalState;
  setState: Dispatch<SetStateAction<PortalState>>;
  countdown: string;
  now: number;
  onBack: () => void;
  onNext: (id: number) => void;
  onReport: () => void;
}) {
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [successOpen, setSuccessOpen] = useState(false);
  const [celebrationKey, setCelebrationKey] = useState(0);
  const [expandedReference, setExpandedReference] = useState<string | null>(null);
  const progress = getAssignmentProgress(state, assignment.id);
  const available = isAssignmentAvailable(state, assignment.id, now);
  const campaignPhase = getCampaignPhase(now);
  const status = progress.completed
    ? "Submitted"
    : !isCampaignActive(now)
      ? campaignPhase === "upcoming"
        ? "Not Started"
        : "Closed"
      : isAssignmentUnlocked(state, assignment.id)
        ? "Available"
        : "Locked";
  const isFinal = assignment.id === portalAssignments.length;
  const orderCorrect =
    !assignment.correctStages ||
    assignment.correctStages.every((stage, index) => state.assignment3Order[index] === stage);

  useEffect(() => {
    if (!available || progress.startedAt) return;
    setState((current) => ({
      ...current,
      assignments: {
        ...current.assignments,
        [String(assignment.id)]: { ...getAssignmentProgress(current, assignment.id), startedAt: Date.now() },
      },
    }));
  }, [assignment.id, available, progress.startedAt, setState]);

  const showHint = () => {
    setState((current) => {
      const item = getAssignmentProgress(current, assignment.id);
      return {
        ...current,
        assignments: {
          ...current.assignments,
          [String(assignment.id)]: { ...item, hintsUsed: Math.min(item.hintsUsed + 1, assignment.hints.length) },
        },
      };
    });
  };

  const openReference = (reference: PortalReference) => {
    setExpandedReference((current) => (current === reference.id ? null : reference.id));
    setState((current) => ({
      ...current,
      openedReferences: uniqueAdd(current.openedReferences, reference.id),
    }));
  };

  const moveStage = (index: number, direction: -1 | 1) => {
    setState((current) => {
      const next = [...current.assignment3Order];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...current, assignment3Order: next };
    });
  };

  const submit = () => {
    setError("");
    if (!available) return;
    if (assignment.correctStages && !orderCorrect) {
      setError("Reconstruct the collaboration sequence first. The answer is revealed only after the order is correct.");
      return;
    }

    if (answer.trim().toUpperCase() !== assignment.answer) {
      setError("That submission is not accepted yet. Re-read the references and try again.");
      return;
    }

    setState((current) => ({
      ...current,
      assignments: {
        ...current.assignments,
        [String(assignment.id)]: {
          ...getAssignmentProgress(current, assignment.id),
          completed: true,
          completedAt: Date.now(),
        },
      },
    }));
    setCelebrationKey((current) => current + 1);
    setSuccessOpen(true);
  };

  if (!available) {
    return (
      <section className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-[#070605]/58 px-5 py-16">
        <PortalPanel className="max-w-xl text-center">
          <LockKeyhole className="mx-auto h-12 w-12 text-unsw-red" />
          <h1 className="mt-5 text-4xl font-black text-white">Assignment Locked</h1>
          <p className="mt-4 text-lg font-semibold leading-relaxed text-white/60">
            {getAssignmentUnavailableMessage(state, assignment.id, now)}
          </p>
          <button type="button" onClick={onBack} className="mt-8 rounded-md bg-unsw-red px-5 py-3 text-sm font-black text-white">
            Back to Dashboard
          </button>
        </PortalPanel>
      </section>
    );
  }

  return (
    <section className="min-h-[calc(100vh-5rem)] bg-[#070605]/58 px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-[1320px]">
        <button
          type="button"
          onClick={onBack}
          className="mb-5 inline-flex items-center gap-2 text-sm font-black uppercase tracking-[0.1em] text-white/50 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Dashboard
        </button>

        <div className="grid gap-5 lg:grid-cols-[0.82fr_1.18fr]">
          <PortalPanel>
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.16em] text-unsw-red">
                  Assignment {String(assignment.id).padStart(2, "0")}
                </p>
                <h1 className="mt-3 text-4xl font-black leading-tight text-white sm:text-5xl">{assignment.title}</h1>
              </div>
              <StatusBadge status={status} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Metric label="DDL" value={countdown} pulse />
              <Metric label="Difficulty" value={assignment.difficulty} />
              <Metric label="Estimated Effort" value={assignment.effort} />
              <Metric label="Completion" value={progress.completedAt ? formatDateTime(progress.completedAt) : "Pending"} />
            </div>

            <section className="mt-6 rounded-lg border border-white/10 bg-[#050504]/82 p-5">
              <h2 className="text-xs font-black uppercase tracking-[0.16em] text-white/40">Assignment Brief</h2>
              <p className="mt-4 text-base font-semibold leading-relaxed text-white/70">{assignment.brief}</p>
              <pre className="mt-5 whitespace-pre-wrap rounded-md border border-unsw-red/20 bg-[#050504]/88 p-4 text-sm font-bold leading-relaxed text-white/70">
                {assignment.prompt}
              </pre>
            </section>

            {assignment.stages ? (
              <section className="mt-5 rounded-lg border border-white/10 bg-[#090807]/72 p-5">
                <h2 className="text-xs font-black uppercase tracking-[0.16em] text-white/40">Sequence Builder</h2>
                <div className="mt-4 grid gap-2">
                  {state.assignment3Order.map((stage, index) => (
                    <div key={stage} className="flex items-center justify-between rounded-md border border-white/10 bg-[#050504]/70 px-4 py-3">
                      <span className="text-lg font-black text-white">{stage}</span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => moveStage(index, -1)}
                          className="rounded-md border border-white/10 p-2 text-white/60 transition hover:text-white"
                          aria-label={`Move ${stage} up`}
                        >
                          <ChevronUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveStage(index, 1)}
                          className="rounded-md border border-white/10 p-2 text-white/60 transition hover:text-white"
                          aria-label={`Move ${stage} down`}
                        >
                          <ChevronDown className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                {orderCorrect ? (
                  <p className="mt-4 rounded-md border border-unsw-red/30 bg-unsw-red/10 p-3 text-sm font-black text-white">
                    Sequence accepted. Read the first letter of each stage.
                  </p>
                ) : null}
              </section>
            ) : null}

            <section className="mt-5 rounded-lg border border-white/10 bg-white/[0.04] p-5">
              <h2 className="text-xs font-black uppercase tracking-[0.16em] text-white/40">Submission</h2>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <input
                  value={answer}
                  onChange={(event) => setAnswer(event.target.value)}
                  placeholder={assignment.answer.replace(/./g, "_ ")}
                  className="min-w-0 flex-1 rounded-md border border-white/10 bg-black/30 px-4 py-3 text-base font-black uppercase tracking-[0.12em] text-white outline-none transition focus:border-unsw-red/70"
                />
                <button type="button" onClick={submit} className="rounded-md bg-unsw-red px-5 py-3 text-sm font-black text-white shadow-redglow">
                  Submit
                </button>
              </div>
              {error ? <p className="mt-3 rounded-md border border-unsw-red/40 bg-unsw-red/10 p-3 text-sm font-bold text-white">{error}</p> : null}
            </section>

            <section className="mt-5 rounded-lg border border-white/10 bg-[#090807]/72 p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xs font-black uppercase tracking-[0.16em] text-white/40">Hint Panel</h2>
                <button
                  type="button"
                  onClick={showHint}
                  disabled={progress.hintsUsed >= assignment.hints.length}
                  className="rounded-md border border-white/10 px-3 py-2 text-xs font-black uppercase tracking-[0.1em] text-white/60 transition hover:text-white disabled:opacity-35"
                >
                  Show Hint
                </button>
              </div>
              <div className="mt-4 grid gap-2">
                {assignment.hints.slice(0, progress.hintsUsed).map((hint, index) => (
                  <p key={hint} className="rounded-md bg-[#050504]/70 p-3 text-sm font-semibold text-white/70">
                    Hint {index + 1}: {hint}
                  </p>
                ))}
              </div>
            </section>
          </PortalPanel>

          <PortalPanel className="!bg-[#050504]/78">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.16em] text-unsw-red">References / 参考文献</p>
                <h2 className="mt-3 text-3xl font-black text-white">Micro-Evidence Library</h2>
              </div>
              <span className="rounded-md border border-white/10 px-3 py-2 text-xs font-black text-white/50">
                {assignment.references.length} files
              </span>
            </div>

            <div className="grid gap-3">
              {assignment.references.map((reference) => {
                const expanded = expandedReference === reference.id;
                return (
                  <article key={reference.id} className="rounded-lg border border-white/10 bg-[#060504]/72">
                    <button
                      type="button"
                      onClick={() => openReference(reference)}
                      className="flex w-full items-start justify-between gap-4 p-4 text-left"
                    >
                      <div className="min-w-0">
                        <span className="inline-flex rounded-md border border-unsw-red/40 bg-unsw-red/10 px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-white">
                          {reference.type}
                        </span>
                        <h3 className="mt-3 text-xl font-black text-white">{reference.title}</h3>
                        <p className="mt-2 text-sm font-semibold leading-relaxed text-white/50">{reference.preview}</p>
                      </div>
                      <Eye className="mt-1 h-5 w-5 shrink-0 text-white/30" />
                    </button>
                    <AnimatePresence>
                      {expanded ? (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <pre className="whitespace-pre-wrap border-t border-white/10 bg-[#050504]/82 p-4 text-sm font-semibold leading-relaxed text-white/70">
                            {reference.content}
                          </pre>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </article>
                );
              })}
            </div>
            <p className="mt-5 rounded-md border border-white/10 bg-white/[0.035] p-4 text-sm font-semibold leading-relaxed text-white/50">
              Prototype evidence documents inspired by university assessment practices; created for FYP demonstration.
            </p>
          </PortalPanel>
        </div>
      </div>

      <InfoModal
        title={assignment.successTitle}
        open={successOpen}
        onClose={() => setSuccessOpen(false)}
        celebrate
        celebrationKey={celebrationKey}
      >
        <p className="text-lg font-semibold leading-relaxed text-white/70">{assignment.successText}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {!isFinal ? (
            <button
              type="button"
              onClick={() => onNext(assignment.id + 1)}
              className="rounded-md bg-unsw-red px-5 py-3 text-sm font-black text-white"
            >
              Continue to Assignment {String(assignment.id + 1).padStart(2, "0")}
            </button>
          ) : (
            <button type="button" onClick={onReport} className="rounded-md bg-unsw-red px-5 py-3 text-sm font-black text-white">
              View Final Report
            </button>
          )}
          <button type="button" onClick={onBack} className="rounded-md border border-white/10 px-5 py-3 text-sm font-black text-white/70">
            Back to Dashboard
          </button>
        </div>
      </InfoModal>
    </section>
  );
}

function FinalReportView({
  state,
  now,
  completedCount,
  totalHints,
  onDashboard,
  onHome,
  onReset,
}: {
  state: PortalState;
  now: number;
  completedCount: number;
  totalHints: number;
  onDashboard: () => void;
  onHome: () => void;
  onReset: () => void;
}) {
  const completionTimes = portalAssignments
    .map((assignment) => getAssignmentProgress(state, assignment.id).completedAt)
    .filter((time): time is number => Boolean(time));
  const startedTimes = portalAssignments
    .map((assignment) => getAssignmentProgress(state, assignment.id).startedAt)
    .filter((time): time is number => Boolean(time));
  const firstStart = startedTimes.length ? Math.min(...startedTimes) : now;
  const lastCompletion = completionTimes.length ? Math.max(...completionTimes) : now;
  const deadlineStatus =
    lastCompletion >= campaignStartTimeMs && lastCompletion <= campaignDeadlineMs ? "Within global deadline" : "Outside campaign period";

  return (
    <section className="min-h-[calc(100vh-5rem)] bg-[#070605]/58 px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-[1180px]">
        <PortalPanel className="!bg-[#050504]/76">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.16em] text-unsw-red">Final Completion Report</p>
              <h1 className="mt-3 text-4xl font-black text-white sm:text-6xl">UNSW Student Completion Report</h1>
            </div>
            <Trophy className="h-14 w-14 text-unsw-red" />
          </div>

          <div className="mt-8 grid gap-3 md:grid-cols-3">
            <Metric label="Username" value={state.account?.username ?? "Demo Student"} />
            <Metric label="Mock Student ID" value={state.account?.zid ?? "z5482197"} />
            <Metric label="Assignments Completed" value={`${completedCount} / 4`} />
            <Metric label="References Reviewed" value={String(state.openedReferences.length)} />
            <Metric label="Hints Used" value={String(totalHints)} />
            <Metric label="Total Completion Time" value={formatDuration(lastCompletion - firstStart)} />
            <Metric label="Global Deadline Status" value={deadlineStatus} />
            <Metric label="Campaign Deadline" value={formatDateTime(state.campaignDeadline)} />
            <Metric label="Unlocked Words" value="MIND · HAND · HEART · PROGRESS" />
          </div>

          <section className="mt-8 rounded-lg border border-unsw-red/30 bg-unsw-red/10 p-6">
            <h2 className="text-3xl font-black text-white">Share Card</h2>
            <p className="mt-5 text-2xl font-black leading-tight text-white">
              UNSW is not only seen in scale.
              <br />
              It is proved in detail, process and growth.
            </p>
            <p className="mt-5 text-lg font-semibold leading-relaxed text-white/70">
              真正读懂 UNSW，不只要见其大，也要见其微。
              <br />
              从思维训练、作业修改、协作过程到成长转化，
              <br />
              一所大学的价值，在学生成长的每一步中被证明。
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["MIND", "HAND", "HEART", "PROGRESS"].map((word) => (
                <span key={word} className="rounded-md bg-black/40 px-3 py-2 text-sm font-black tracking-[0.12em] text-white">
                  {word}
                </span>
              ))}
            </div>
          </section>

          <section className="mt-8 overflow-hidden rounded-lg border border-white/10 bg-[#050504]/76 p-5">
            <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr] lg:items-stretch">
              <div className="flex flex-col justify-between">
                <div>
                  <h2 className="text-2xl font-black text-white">Reward Module</h2>
                  <p className="mt-4 max-w-3xl text-base font-semibold leading-relaxed text-white/70">
                    Complete all 4 assignments within the campaign period. Fastest students may be invited to a Sydney study tour.
                    Leave your email contact below. If you are selected for the final reward, we will contact you through this address.
                  </p>
                </div>
                <label className="mt-6 block max-w-xl">
                  <span className="text-[11px] font-black uppercase tracking-[0.14em] text-unsw-red">Email Contact</span>
                  <input
                    type="email"
                    name="rewardEmail"
                    placeholder="your.email@example.com"
                    className="mt-3 w-full rounded-md border border-white/10 bg-[#050504]/82 px-4 py-3 text-base font-semibold text-white outline-none transition placeholder:text-white/30 focus:border-unsw-red/70 focus:bg-[#090807]/90"
                  />
                  <span className="mt-2 block text-sm font-semibold leading-relaxed text-white/50">
                    Please use an email address you check regularly so the campaign team can reach you if you win.
                  </span>
                </label>
              </div>
              <figure className="relative min-h-[220px] overflow-hidden rounded-lg border border-unsw-red/25 bg-black shadow-[0_24px_70px_rgba(0,0,0,0.4)]">
                <img
                  src="assets/portal/sydney-study-tour-reward.jpg"
                  alt="Free Sydney study tour reward visual"
                  className="h-full w-full object-cover"
                />
                <figcaption className="absolute bottom-0 left-0 right-0 border-t border-white/10 bg-black/65 px-4 py-3 text-xs font-black uppercase tracking-[0.14em] text-white/75 backdrop-blur-md">
                  Sydney Study Tour Reward
                </figcaption>
              </figure>
            </div>
          </section>

          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={onDashboard} className="rounded-md bg-unsw-red px-5 py-3 text-sm font-black text-white">
              Back to Dashboard
            </button>
            <button type="button" onClick={onHome} className="rounded-md border border-white/10 px-5 py-3 text-sm font-black text-white/70">
              Back to Home
            </button>
            <button type="button" onClick={onReset} className="rounded-md border border-white/10 px-5 py-3 text-sm font-black text-white/50">
              Reset Progress
            </button>
          </div>
        </PortalPanel>
      </div>
    </section>
  );
}

function PortalPanel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={["rounded-lg border border-white/10 bg-white/[0.045] p-5 shadow-[0_24px_90px_rgba(0,0,0,0.35)] sm:p-7", className].join(" ")}>
      {children}
    </section>
  );
}

function Metric({ label, value, pulse = false }: { label: string; value: string; pulse?: boolean }) {
  return (
    <div className="rounded-md border border-white/10 bg-black/30 p-4">
      <p className="text-[11px] font-black uppercase tracking-[0.14em] text-white/40">{label}</p>
      <p className={["mt-2 text-lg font-black text-white", pulse ? "animate-pulse text-unsw-red" : ""].join(" ")}>{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const icon = status === "Submitted" ? <CheckCircle2 className="h-4 w-4" /> : status === "Locked" ? <LockKeyhole className="h-4 w-4" /> : <Clock className="h-4 w-4" />;
  return (
    <span
      className={[
        "inline-flex shrink-0 items-center gap-2 rounded-md border px-3 py-2 text-xs font-black uppercase tracking-[0.1em]",
        status === "Submitted"
          ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-100"
          : status === "Available"
            ? "border-unsw-red/40 bg-unsw-red/10 text-white"
            : "border-white/10 bg-white/[0.035] text-white/40",
      ].join(" ")}
    >
      {icon}
      {status}
    </span>
  );
}

const celebrationParticles = [
  { originX: "50%", originY: "38%", x: -460, y: -250, rotate: -34, delay: 0, width: 22, height: 5, color: "#ef3340", radius: "2px" },
  { originX: "50%", originY: "38%", x: -382, y: -316, rotate: 24, delay: 0.02, width: 5, height: 34, color: "#f6f1e8", radius: "2px" },
  { originX: "50%", originY: "38%", x: -298, y: -214, rotate: -73, delay: 0.04, width: 14, height: 14, color: "#d5ad35", radius: "9999px" },
  { originX: "50%", originY: "38%", x: -220, y: -360, rotate: 38, delay: 0.01, width: 26, height: 6, color: "#ef3340", radius: "2px" },
  { originX: "50%", originY: "38%", x: -124, y: -284, rotate: -12, delay: 0.05, width: 5, height: 42, color: "#f6f1e8", radius: "2px" },
  { originX: "50%", originY: "38%", x: -48, y: -396, rotate: 68, delay: 0.03, width: 15, height: 15, color: "#c9a227", radius: "9999px" },
  { originX: "50%", originY: "38%", x: 56, y: -334, rotate: -28, delay: 0, width: 28, height: 7, color: "#ef3340", radius: "2px" },
  { originX: "50%", originY: "38%", x: 148, y: -390, rotate: 52, delay: 0.06, width: 5, height: 36, color: "#f6f1e8", radius: "2px" },
  { originX: "50%", originY: "38%", x: 232, y: -286, rotate: -63, delay: 0.02, width: 16, height: 16, color: "#d5ad35", radius: "9999px" },
  { originX: "50%", originY: "38%", x: 324, y: -236, rotate: 31, delay: 0.04, width: 28, height: 6, color: "#f6f1e8", radius: "2px" },
  { originX: "50%", originY: "38%", x: 416, y: -304, rotate: -44, delay: 0.01, width: 6, height: 38, color: "#ef3340", radius: "2px" },
  { originX: "50%", originY: "38%", x: 486, y: -166, rotate: 72, delay: 0.05, width: 15, height: 15, color: "#d5ad35", radius: "9999px" },
  { originX: "50%", originY: "38%", x: -504, y: -74, rotate: 56, delay: 0.06, width: 6, height: 36, color: "#d5ad35", radius: "2px" },
  { originX: "50%", originY: "38%", x: -410, y: 28, rotate: -19, delay: 0.08, width: 24, height: 5, color: "#f6f1e8", radius: "2px" },
  { originX: "50%", originY: "38%", x: -306, y: 132, rotate: 78, delay: 0.04, width: 13, height: 13, color: "#ef3340", radius: "9999px" },
  { originX: "50%", originY: "38%", x: -188, y: 208, rotate: -38, delay: 0.07, width: 27, height: 6, color: "#d5ad35", radius: "2px" },
  { originX: "50%", originY: "38%", x: -72, y: 248, rotate: 21, delay: 0.05, width: 15, height: 15, color: "#f6f1e8", radius: "9999px" },
  { originX: "50%", originY: "38%", x: 82, y: 236, rotate: -72, delay: 0.03, width: 5, height: 38, color: "#ef3340", radius: "2px" },
  { originX: "50%", originY: "38%", x: 214, y: 176, rotate: 34, delay: 0.07, width: 29, height: 6, color: "#f6f1e8", radius: "2px" },
  { originX: "50%", originY: "38%", x: 332, y: 112, rotate: 82, delay: 0.04, width: 14, height: 14, color: "#d5ad35", radius: "9999px" },
  { originX: "50%", originY: "38%", x: 458, y: 22, rotate: -52, delay: 0.06, width: 6, height: 40, color: "#ef3340", radius: "2px" },
  { originX: "18%", originY: "72%", x: -180, y: -226, rotate: -18, delay: 0.1, width: 24, height: 5, color: "#ef3340", radius: "2px" },
  { originX: "18%", originY: "72%", x: -92, y: -278, rotate: 61, delay: 0.11, width: 5, height: 34, color: "#f6f1e8", radius: "2px" },
  { originX: "18%", originY: "72%", x: 6, y: -316, rotate: -47, delay: 0.13, width: 13, height: 13, color: "#d5ad35", radius: "9999px" },
  { originX: "18%", originY: "72%", x: 104, y: -258, rotate: 33, delay: 0.09, width: 27, height: 6, color: "#f6f1e8", radius: "2px" },
  { originX: "18%", originY: "72%", x: 188, y: -172, rotate: -75, delay: 0.12, width: 5, height: 38, color: "#ef3340", radius: "2px" },
  { originX: "18%", originY: "72%", x: 242, y: -72, rotate: 24, delay: 0.14, width: 14, height: 14, color: "#c9a227", radius: "9999px" },
  { originX: "18%", originY: "72%", x: -238, y: -60, rotate: 72, delay: 0.12, width: 5, height: 32, color: "#d5ad35", radius: "2px" },
  { originX: "18%", originY: "72%", x: -190, y: 54, rotate: -36, delay: 0.15, width: 24, height: 5, color: "#f6f1e8", radius: "2px" },
  { originX: "18%", originY: "72%", x: -98, y: 128, rotate: 46, delay: 0.1, width: 13, height: 13, color: "#ef3340", radius: "9999px" },
  { originX: "18%", originY: "72%", x: 18, y: 154, rotate: -26, delay: 0.13, width: 28, height: 6, color: "#d5ad35", radius: "2px" },
  { originX: "18%", originY: "72%", x: 126, y: 116, rotate: 64, delay: 0.16, width: 5, height: 34, color: "#f6f1e8", radius: "2px" },
  { originX: "82%", originY: "72%", x: -242, y: -72, rotate: -62, delay: 0.12, width: 5, height: 38, color: "#ef3340", radius: "2px" },
  { originX: "82%", originY: "72%", x: -184, y: -174, rotate: 28, delay: 0.09, width: 28, height: 6, color: "#f6f1e8", radius: "2px" },
  { originX: "82%", originY: "72%", x: -106, y: -264, rotate: -34, delay: 0.11, width: 14, height: 14, color: "#d5ad35", radius: "9999px" },
  { originX: "82%", originY: "72%", x: -4, y: -318, rotate: 74, delay: 0.14, width: 5, height: 36, color: "#d5ad35", radius: "2px" },
  { originX: "82%", originY: "72%", x: 96, y: -278, rotate: -18, delay: 0.1, width: 24, height: 5, color: "#ef3340", radius: "2px" },
  { originX: "82%", originY: "72%", x: 180, y: -214, rotate: 52, delay: 0.13, width: 13, height: 13, color: "#f6f1e8", radius: "9999px" },
  { originX: "82%", originY: "72%", x: 238, y: -84, rotate: -48, delay: 0.15, width: 5, height: 34, color: "#f6f1e8", radius: "2px" },
  { originX: "82%", originY: "72%", x: -206, y: 44, rotate: 38, delay: 0.15, width: 25, height: 5, color: "#d5ad35", radius: "2px" },
  { originX: "82%", originY: "72%", x: -112, y: 126, rotate: -72, delay: 0.13, width: 13, height: 13, color: "#ef3340", radius: "9999px" },
  { originX: "82%", originY: "72%", x: 4, y: 154, rotate: 31, delay: 0.11, width: 29, height: 6, color: "#f6f1e8", radius: "2px" },
  { originX: "82%", originY: "72%", x: 116, y: 104, rotate: -58, delay: 0.16, width: 5, height: 36, color: "#ef3340", radius: "2px" },
  { originX: "50%", originY: "38%", x: -12, y: -472, rotate: -8, delay: 0.08, width: 4, height: 48, color: "#f6f1e8", radius: "2px" },
  { originX: "50%", originY: "38%", x: 18, y: 332, rotate: 12, delay: 0.09, width: 4, height: 46, color: "#d5ad35", radius: "2px" },
  { originX: "50%", originY: "38%", x: -548, y: -12, rotate: -84, delay: 0.1, width: 4, height: 44, color: "#ef3340", radius: "2px" },
  { originX: "50%", originY: "38%", x: 556, y: -22, rotate: 86, delay: 0.1, width: 4, height: 44, color: "#f6f1e8", radius: "2px" },
  { originX: "50%", originY: "38%", x: -376, y: 238, rotate: 18, delay: 0.12, width: 18, height: 18, color: "#c9a227", radius: "9999px" },
  { originX: "50%", originY: "38%", x: 382, y: 224, rotate: -18, delay: 0.12, width: 18, height: 18, color: "#ef3340", radius: "9999px" },
] as const;

const celebrationRings = [
  { originX: "50%", originY: "38%", size: 180, color: "rgba(239,51,40,0.46)", delay: 0, scale: 4.1 },
  { originX: "50%", originY: "38%", size: 260, color: "rgba(213,173,53,0.34)", delay: 0.08, scale: 3.4 },
  { originX: "18%", originY: "72%", size: 126, color: "rgba(246,241,232,0.28)", delay: 0.12, scale: 3 },
  { originX: "82%", originY: "72%", size: 126, color: "rgba(246,241,232,0.28)", delay: 0.12, scale: 3 },
] as const;

function CelebrationBurst() {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      {celebrationRings.map((ring, index) => (
        <motion.span
          key={`ring-${index}`}
          className="absolute rounded-full border"
          initial={{ opacity: 0, scale: 0.24, x: "-50%", y: "-50%" }}
          animate={{ opacity: [0, 0.72, 0], scale: ring.scale, x: "-50%", y: "-50%" }}
          transition={{ duration: 1.5, delay: ring.delay, ease: "easeOut" }}
          style={{
            left: ring.originX,
            top: ring.originY,
            width: ring.size,
            height: ring.size,
            borderColor: ring.color,
          }}
        />
      ))}
      {celebrationParticles.map((particle, index) => (
        <motion.span
          key={index}
          className="absolute shadow-[0_0_18px_rgba(213,173,53,0.2)]"
          initial={{ opacity: 0, scale: 0.5, x: 0, y: 0, rotate: particle.rotate * -0.28 }}
          animate={{
            opacity: [0, 1, 0.92, 0],
            scale: [0.5, 1.12, 0.9],
            x: particle.x,
            y: particle.y,
            rotate: particle.rotate,
          }}
          transition={{
            duration: 2,
            delay: particle.delay,
            ease: [0.16, 1, 0.3, 1],
          }}
          style={{
            left: particle.originX,
            top: particle.originY,
            width: particle.width,
            height: particle.height,
            backgroundColor: particle.color,
            borderRadius: particle.radius,
          }}
        />
      ))}
    </div>
  );
}

const ceremonyFluidConfig = {
  simResolution: 64,
  dyeResolution: 512,
  pressureIterations: 8,
  curl: 2.4,
  densityDissipation: 4.8,
  velocityDissipation: 3.2,
  shading: false,
  durationMs: 2400,
} as const;

const ceremonyFluidSplats = [
  { x: 0.5, y: 0.36, radius: 0.22, delay: 0, color: [0.94, 0.2, 0.16] },
  { x: 0.18, y: 0.72, radius: 0.19, delay: 0.1, color: [0.84, 0.68, 0.22] },
  { x: 0.82, y: 0.72, radius: 0.19, delay: 0.12, color: [0.96, 0.91, 0.83] },
  { x: 0.3, y: 0.28, radius: 0.16, delay: 0.18, color: [0.96, 0.91, 0.83] },
  { x: 0.72, y: 0.26, radius: 0.16, delay: 0.2, color: [0.84, 0.68, 0.22] },
] as const;

function CeremonyFluidBurst({ burstKey }: { burstKey: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    setVisible(true);
  }, [burstKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      preserveDrawingBuffer: false,
      stencil: false,
    });
    if (!gl) {
      setVisible(false);
      return;
    }

    let active = true;
    let animationFrame = 0;
    const startedAt = performance.now();
    const durationSeconds = ceremonyFluidConfig.durationMs / 1000;

    const vertexShaderSource = `
      attribute vec2 aPosition;
      varying vec2 vUv;

      void main() {
        vUv = aPosition * 0.5 + 0.5;
        gl_Position = vec4(aPosition, 0.0, 1.0);
      }
    `;

    const fragmentShaderSource = `
      precision highp float;
      #define SPLAT_COUNT 5

      varying vec2 vUv;
      uniform vec2 uResolution;
      uniform float uTime;
      uniform vec4 uSplats[SPLAT_COUNT];
      uniform vec3 uColors[SPLAT_COUNT];
      uniform vec4 uFluidParams;
      uniform vec2 uDissipation;
      uniform float uShading;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      mat2 rotate2d(float angle) {
        float s = sin(angle);
        float c = cos(angle);
        return mat2(c, -s, s, c);
      }

      void main() {
        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec3 color = vec3(0.0);
        float alpha = 0.0;

        for (int i = 0; i < SPLAT_COUNT; i++) {
          vec4 splat = uSplats[i];
          float t = max(uTime - splat.w, 0.0);
          float life = smoothstep(0.0, 0.16, t) * (1.0 - smoothstep(1.45, uDissipation.y, t));
          vec2 p = vUv - splat.xy;
          p.x *= aspect;
          float dist = length(p);
          float swirl = (1.0 - smoothstep(0.0, splat.z * 2.9, dist)) * uFluidParams.z * (0.9 + t * 0.18);
          vec2 q = rotate2d(swirl + float(i) * 0.56) * p;
          float solverSoftness = 1.0 + uFluidParams.y * 0.01;
          float expansion = splat.z * (0.62 + t * (0.72 + uDissipation.x * 0.04));
          float core = exp(-dot(q, q) / max(expansion * expansion, 0.0001));
          float ring = exp(-pow((dist - expansion * solverSoftness) / max(splat.z * 0.18, 0.001), 2.0));
          float veins = noise((q * (uFluidParams.x * 0.18)) + vec2(t * 1.3, -t * 0.9));
          float dissipation = exp(-t * uFluidParams.w * 0.18);
          float plume = (core * (0.72 + veins * 0.54) + ring * 0.32) * life * dissipation;
          vec3 shaded = mix(uColors[i], uColors[i] * (0.9 + core * 0.36), uShading);
          color += shaded * plume;
          alpha += plume * (0.42 + core * 0.34);
        }

        float wholeFade = 1.0 - smoothstep(uDissipation.y - 0.55, uDissipation.y, uTime);
        color *= wholeFade;
        alpha = clamp(alpha * wholeFade, 0.0, 0.78);
        gl_FragColor = vec4(color, alpha);
      }
    `;

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertexShader = compileShader(gl.VERTEX_SHADER, vertexShaderSource);
    const fragmentShader = compileShader(gl.FRAGMENT_SHADER, fragmentShaderSource);
    if (!vertexShader || !fragmentShader) {
      setVisible(false);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      setVisible(false);
      return;
    }

    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      setVisible(false);
      return;
    }

    const positionBuffer = gl.createBuffer();
    const positionAttribute = gl.getAttribLocation(program, "aPosition");
    const resolutionUniform = gl.getUniformLocation(program, "uResolution");
    const timeUniform = gl.getUniformLocation(program, "uTime");
    const splatsUniform = gl.getUniformLocation(program, "uSplats[0]");
    const colorsUniform = gl.getUniformLocation(program, "uColors[0]");
    const fluidParamsUniform = gl.getUniformLocation(program, "uFluidParams");
    const dissipationUniform = gl.getUniformLocation(program, "uDissipation");
    const shadingUniform = gl.getUniformLocation(program, "uShading");

    if (
      !positionBuffer ||
      positionAttribute < 0 ||
      !resolutionUniform ||
      !timeUniform ||
      !splatsUniform ||
      !colorsUniform ||
      !fluidParamsUniform ||
      !dissipationUniform ||
      !shadingUniform
    ) {
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      setVisible(false);
      return;
    }

    const splatData = new Float32Array(
      ceremonyFluidSplats.flatMap((splat) => [splat.x, 1 - splat.y, splat.radius, splat.delay]),
    );
    const colorData = new Float32Array(ceremonyFluidSplats.flatMap((splat) => splat.color));
    const vertices = new Float32Array([-1, -1, -1, 1, 1, -1, 1, 1]);

    const fitCanvas = () => {
      const aspect = Math.max(0.1, window.innerWidth / Math.max(window.innerHeight, 1));
      const maxSide = ceremonyFluidConfig.dyeResolution;
      const width = aspect >= 1 ? maxSide : Math.round(maxSide * aspect);
      const height = aspect >= 1 ? Math.round(maxSide / aspect) : maxSide;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      return { width, height };
    };

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(positionAttribute);
    gl.vertexAttribPointer(positionAttribute, 2, gl.FLOAT, false, 0, 0);
    gl.uniform4fv(splatsUniform, splatData);
    gl.uniform3fv(colorsUniform, colorData);
    gl.uniform4f(
      fluidParamsUniform,
      ceremonyFluidConfig.simResolution,
      ceremonyFluidConfig.pressureIterations,
      ceremonyFluidConfig.curl,
      ceremonyFluidConfig.densityDissipation,
    );
    gl.uniform2f(dissipationUniform, ceremonyFluidConfig.velocityDissipation, durationSeconds);
    gl.uniform1f(shadingUniform, ceremonyFluidConfig.shading ? 1 : 0);
    gl.clearColor(0, 0, 0, 0);

    const render = (frameTime: number) => {
      if (!active) return;
      const elapsedSeconds = (frameTime - startedAt) / 1000;
      const { width, height } = fitCanvas();
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(resolutionUniform, width, height);
      gl.uniform1f(timeUniform, elapsedSeconds);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (elapsedSeconds >= durationSeconds + 0.16) {
        active = false;
        setVisible(false);
        return;
      }

      animationFrame = window.requestAnimationFrame(render);
    };

    animationFrame = window.requestAnimationFrame(render);

    return () => {
      active = false;
      window.cancelAnimationFrame(animationFrame);
      gl.deleteBuffer(positionBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
    };
  }, [burstKey]);

  if (!visible) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-80"
      style={{ mixBlendMode: "screen" }}
      aria-hidden="true"
    />
  );
}

function StaffAccessModal({
  open,
  action,
  password,
  error,
  onPasswordChange,
  onClose,
  onConfirm,
}: {
  open: boolean;
  action: StaffAction | null;
  password: string;
  error: string;
  onPasswordChange: (value: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const actionLabel = action === "resetDemo" ? "Reset Demo" : "Demo Unlock";
  const actionDescription =
    action === "resetDemo"
      ? "This will clear the current student progress and return the portal to its initial state."
      : "This will unlock the completed demo state and move directly to the completion report.";

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/78 px-4 py-6 backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.form
            className="relative w-full max-w-md rounded-lg border border-white/10 bg-[#0b0907] p-6 shadow-[0_32px_100px_rgba(0,0,0,0.62)]"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            onClick={(event) => event.stopPropagation()}
            onSubmit={(event: FormEvent) => {
              event.preventDefault();
              onConfirm();
            }}
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 rounded-md border border-white/10 p-2 text-white/50 transition hover:text-white"
              aria-label="Close staff access"
            >
              <X className="h-5 w-5" />
            </button>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-unsw-red">Staff Access Required</p>
            <h2 className="mt-3 pr-12 text-3xl font-black leading-tight text-white">{actionLabel}</h2>
            <p className="mt-4 text-sm font-semibold leading-relaxed text-white/60">{actionDescription}</p>

            <label className="mt-6 grid gap-2 text-sm font-bold text-white/70">
              Staff Password
              <input
                type="password"
                value={password}
                autoFocus
                onChange={(event) => onPasswordChange(event.target.value)}
                className="rounded-md border border-white/10 bg-[#050504]/82 px-4 py-3 text-base font-semibold text-white outline-none transition placeholder:text-white/30 focus:border-unsw-red/70 focus:bg-[#090807]/90"
                placeholder="Enter staff password"
              />
            </label>

            {error ? <p className="mt-4 rounded-md border border-unsw-red/40 bg-unsw-red/10 p-3 text-sm font-bold text-white">{error}</p> : null}

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-white/10 px-4 py-3 text-sm font-black uppercase tracking-[0.08em] text-white/60 transition hover:border-white/20 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-unsw-red px-4 py-3 text-sm font-black uppercase tracking-[0.08em] text-white shadow-redglow transition hover:brightness-110"
              >
                Confirm
              </button>
            </div>
          </motion.form>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function InfoModal({
  title,
  open,
  onClose,
  celebrate = false,
  celebrationKey = 0,
  children,
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  celebrate?: boolean;
  celebrationKey?: number;
  children: ReactNode;
}) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 px-4 py-6 backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          {celebrate ? (
            <>
              <CeremonyFluidBurst key={`fluid-${celebrationKey}`} burstKey={celebrationKey} />
              <CelebrationBurst key={`burst-${celebrationKey}`} />
            </>
          ) : null}
          <motion.article
            className="relative z-10 w-full max-w-2xl rounded-lg border border-white/10 bg-[#0b0907] p-6 shadow-[0_32px_100px_rgba(0,0,0,0.62)] sm:p-8"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 z-20 rounded-md border border-white/10 p-2 text-white/50 transition hover:text-white"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
            <h2 className="relative z-10 pr-12 text-3xl font-black leading-tight text-white">{title}</h2>
            <div className="relative z-10 mt-5">{children}</div>
          </motion.article>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
