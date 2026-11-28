import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BellRing,
  Building2,
  CheckCircle2,
  FileCheck2,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLE_HOME_PATH } from '../../utils/constants';

const FEATURES = [
  {
    icon: FileCheck2,
    title: 'Automated Eligibility Engine',
    desc: 'Instant backend-verified checks on CGPA, active backlogs, branch, and 10th/12th scores before applying.',
  },
  {
    icon: Building2,
    title: 'Centralized Drive Hub',
    desc: 'Discover verified campus placement drives with transparent CTC, selection rounds, and deadlines.',
  },
  {
    icon: BellRing,
    title: 'Real-Time Application Timeline',
    desc: 'Track every stage from Applied to Shortlisted, Interview Scheduled, and Selected with timestamps.',
  },
  {
    icon: BarChart3,
    title: 'Live Placement Analytics',
    desc: 'Interactive Recharts dashboards for department-wise placements, package slabs, and recruiter hiring.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Resume Vault',
    desc: 'Protected PDF resume uploads accessible strictly to the student and authorized placement officers.',
  },
  {
    icon: Users,
    title: 'Multi-Role Governance',
    desc: 'Dedicated workspaces for Students, Placement Officers (TPO), and Super Admins with audit trails.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Complete Academic Profile',
    desc: 'Register with university roll number, update CGPA, skills, projects, and upload your PDF resume.',
  },
  {
    step: '02',
    title: 'Verify Drive Eligibility',
    desc: 'Browse active drives and immediately see whether you meet every criterion—or the exact reason why not.',
  },
  {
    step: '03',
    title: 'Apply & Track Progress',
    desc: 'Submit applications in one click and follow live officer status updates through a timestamped timeline.',
  },
];

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-royal-700 py-20 text-white sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-blue-100 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                Smart Campus Recruitment Platform
              </div>
              <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl sm:leading-tight">
                Digitize Campus Placements with Precision &amp; Transparency
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-blue-100/90 sm:text-lg">
                Replace scattered spreadsheets and group messages with a single, intelligent portal
                connecting students, Placement Officers, and administrators.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                {isAuthenticated ? (
                  <Link
                    to={ROLE_HOME_PATH[user?.role] || '/student/dashboard'}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-navy-900 shadow-lg transition hover:bg-blue-50"
                  >
                    Open My Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-navy-900 shadow-lg transition hover:bg-blue-50"
                    >
                      Register as Student
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
                    >
                      Sign In to Portal
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Product Preview Card */}
            <div className="rounded-2xl border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <div className="flex items-center gap-2.5">
                  <GraduationCap className="h-5 w-5 text-blue-200" />
                  <span className="text-sm font-semibold text-white">
                    Live Eligibility Verification
                  </span>
                </div>
                <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-200">
                  Backend Enforced
                </span>
              </div>
              <div className="mt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3">
                  <span className="text-blue-100">Minimum CGPA &ge; 7.0</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" /> Checked
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3">
                  <span className="text-blue-100">Branch &amp; Passing Year Match</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" /> Checked
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3">
                  <span className="text-blue-100">Active Backlogs &amp; 10th/12th Cutoff</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" /> Checked
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3">
                  <span className="text-blue-100">Deadline &amp; Duplicate Guard</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" /> Enforced
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-royal-600">
              Platform Capabilities
            </span>
            <h2 className="mt-2 text-2xl font-bold text-navy-900 sm:text-3xl dark:text-white">
              Built for Modern University Placement Cells
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base dark:text-slate-400">
              Every module is engineered around real campus recruitment workflows and role-based security.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="card p-6 transition-all hover:-translate-y-0.5 hover:shadow-soft">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal-50 text-royal-600 dark:bg-royal-950/60 dark:text-royal-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section id="workflow" className="border-y border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-royal-600">
              Simple Workflow
            </span>
            <h2 className="mt-2 text-2xl font-bold text-navy-900 sm:text-3xl dark:text-white">
              From Registration to Offer Letter
            </h2>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {WORKFLOW_STEPS.map((w) => (
              <div key={w.step} className="rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-royal-600 text-sm font-bold text-white">
                  {w.step}
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{w.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Role Portals */}
      <section id="roles" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-royal-600">
              Role-Based Access
            </span>
            <h2 className="mt-2 text-2xl font-bold text-navy-900 sm:text-3xl dark:text-white">
              Three Dedicated Portals, One Source of Truth
            </h2>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            <div className="card p-6">
              <h3 className="text-lg font-bold text-navy-900 dark:text-white">Student Portal</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Maintain academic credentials, upload PDF resumes, check drive eligibility, apply in one click, and track selection rounds.
              </p>
              <Link to="/register" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-royal-600 hover:underline">
                Create Student Account <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="card p-6">
              <h3 className="text-lg font-bold text-navy-900 dark:text-white">Placement Officer (TPO)</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Onboard recruiters, publish drives with strict cutoffs, shortlist candidates, export CSV reports, and analyze placement trends.
              </p>
              <Link to="/login" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-royal-600 hover:underline">
                TPO Sign In <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="card p-6">
              <h3 className="text-lg font-bold text-navy-900 dark:text-white">Super Admin</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Manage placement officer accounts, configure college departments, govern platform settings, and audit activity logs.
              </p>
              <Link to="/login" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-royal-600 hover:underline">
                Admin Sign In <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
