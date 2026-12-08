/**
 * Admin.tsx: the admin console shell.
 *  - Auth guard (admin only), sidebar, header, confirmation dialog.
 *  - The event chosen in Registrations and the Form builder, shared so other tabs can open them on an event.
 * Each tab lives in ./admin/.
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Loader2, Calendar, Users, Newspaper, Clipboard, Edit,
  Archive, Plus, LayoutDashboard, LogOut,
  Bot, BarChart2, Clock, Sparkles, Route, Menu,
} from 'lucide-react';


import { useAuth } from '../contexts/AuthContext';
import { getAuthHeaders } from '../lib/api';
import { notify } from '../lib/notifications';
import { ComponentErrorBoundary } from '../components/common/ComponentErrorBoundary';

import DashboardTab from './admin/DashboardTab';
import RegistrationsTab from './admin/RegistrationsTab';
import CreateEventTab from './admin/CreateEventTab';
import ManageEventsTab from './admin/ManageEventsTab';
import ManageMembersProjectsTab from './admin/ManageMembersProjectsTab';
import PastEventsAchievementsTab from './admin/PastEventsAchievementsTab';
import ManageNewsResourcesTab from './admin/ManageNewsResourcesTab';
import ManageWeeklyVenezaTab from './admin/ManageWeeklyVenezaTab';
import ManageHomepageTab from './admin/ManageHomepageTab';
import ChatbotAnalytics from '../chatbot/ChatbotAnalytics';
import AnalyticsTab from './admin/AnalyticsTab';
import RoadmapProgressTab from './admin/RoadmapProgressTab';
import FormBuilderTab from './admin/FormBuilderTab';
import type { AdminTab } from './admin/tabs';

// ─── Types ────────────────────────────────────────────────────────────────────

type ActiveTab = AdminTab;

interface NavItem {
  id: ActiveTab;
  label: string;
  icon: React.ReactNode;
  section?: string;
}

// ─── Navigation Config ────────────────────────────────────────────────────────

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard',         label: 'Dashboard',           icon: <LayoutDashboard size={16} />,  section: 'Overview' },
  { id: 'registrations',     label: 'Registrations',       icon: <Clipboard size={16} />,        section: 'Events' },
  { id: 'createEvent',       label: 'Create Event',        icon: <Plus size={16} />,             section: 'Events' },
  { id: 'formBuilder',       label: 'Form Builder',        icon: <Edit size={16} />,             section: 'Events' },
  { id: 'manageEvents',      label: 'Manage Events',       icon: <Calendar size={16} />,         section: 'Events' },
  { id: 'manageMembers',     label: 'Members & Projects',  icon: <Users size={16} />,            section: 'Content' },
  { id: 'pastEvents',        label: 'Past Events & Achievements', icon: <Archive size={16} />,   section: 'Content' },
  { id: 'manageNews',        label: 'News & Resources',    icon: <Newspaper size={16} />,        section: 'Content' },
  { id: 'manageWeeklyVeneza',label: 'Weekly Veneza',       icon: <Clock size={16} />,            section: 'Content' },
  { id: 'manageHomepage',    label: 'Homepage Strip',      icon: <Sparkles size={16} />,         section: 'Content' },
  { id: 'chatbotAnalytics',  label: 'Chatbot Analytics',   icon: <Bot size={16} />,             section: 'Analytics' },
  { id: 'analytics',         label: 'Site Analytics',      icon: <BarChart2 size={16} />,        section: 'Analytics' },
  { id: 'roadmapProgress',   label: 'Roadmap Progress',    icon: <Route size={16} />,            section: 'Analytics' },
];

// ─── Component ────────────────────────────────────────────────────────────────

const Admin = () => {
  const { user, isAuthenticated, isAdmin, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ── Shared cross-tab state ──────────────────────────────────────────────────
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
  const [builderEventId, setBuilderEventId] = useState<number | null>(null);


  // ── Toast ───────────────────────────────────────────────────────────────────
  const [toast, setToast] = useState<{ isOpen: boolean; message: string; type: 'success' | 'error' | 'info' }>({
    isOpen: false, message: '', type: 'info',
  });

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    if (type === 'success') {
      notify.success(message);
    } else if (type === 'error') {
      notify.error(message);
    } else {
      notify.info(message);
    }
  };

  // ── Confirm modal ───────────────────────────────────────────────────────────
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean; title: string; message: string;
    onConfirm: () => Promise<void> | void; isDestructive?: boolean;
  }>({ isOpen: false, title: '', message: '', onConfirm: () => {}, isDestructive: false });
  const [isConfirming, setIsConfirming] = useState(false);

  const openConfirm = (title: string, message: string, onConfirm: () => Promise<void> | void, isDestructive = false) =>
    setConfirmModal({ isOpen: true, title, message, onConfirm, isDestructive });


  // ── Auth guard ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!authLoading && (!isAuthenticated || !isAdmin)) {
      navigate('/login', { replace: true });
    }
  }, [authLoading, isAuthenticated, isAdmin, navigate]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
          <p className="text-xs text-muted-foreground font-mono">Verifying admin session…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) return null;


  // ── Sidebar sections ────────────────────────────────────────────────────────
  const sections = [...new Set(NAV_ITEMS.map(i => i.section))];


  return (
    <>
      {/* Frame: fixed sidebar, header, and a content area that fills the screen and scrolls itself */}
      <div className="h-[100dvh] flex bg-background text-foreground overflow-hidden" style={{ fontFamily: 'var(--font-sans)' }}>

        {/* ── Sidebar ─────────────────────────────────────────────── */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-60 flex flex-col bg-card border-r border-border transition-transform duration-200 ${
            sidebarOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full'
          } lg:translate-x-0 lg:shadow-none`}
        >
          <div className="h-14 px-4 flex items-center gap-2.5 shrink-0 border-b border-border">
            <div className="w-7 h-7 rounded-md bg-foreground text-background flex items-center justify-center text-[11px] font-bold tracking-tight shrink-0">AI</div>
            <div className="min-w-0 leading-tight">
              <p className="text-[13px] font-semibold text-foreground truncate">AI Club DAU</p>
              <p className="text-[11px] text-muted-foreground">Admin</p>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto px-2 pb-3" aria-label="Admin sections">
            {sections.map(section => (
              <div key={section}>
                <p className="px-3 pt-4 pb-1 text-[11px] font-medium text-muted-foreground">{section}</p>
                {NAV_ITEMS.filter(i => i.section === section).map(item => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
                      aria-current={active ? 'page' : undefined}
                      className={`w-full h-8 flex items-center gap-2.5 px-3 rounded-md text-[13px] transition-colors ${
                        active ? 'bg-muted text-foreground font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                      }`}
                    >
                      <span className={`shrink-0 ${active ? 'text-foreground' : ''}`}>{item.icon}</span>
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          <div className="shrink-0 border-t border-border p-3 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-[11px] font-semibold shrink-0">
              {(user?.name || 'A').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase()}
            </div>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="text-xs font-medium text-foreground truncate">{user?.name || 'Administrator'}</p>
              <p className="text-[11px] text-muted-foreground truncate">{user?.email || ''}</p>
            </div>
            <button onClick={() => navigate('/')} title="Back to site" aria-label="Back to site"
              className="w-8 h-8 inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted shrink-0">
              <LogOut size={14} />
            </button>
          </div>
        </aside>

        {/* Mobile backdrop */}
        {sidebarOpen && <div className="fixed inset-0 z-30 bg-foreground/20 lg:hidden" onClick={() => setSidebarOpen(false)} />}

        {/* ── Main column ─────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-0 lg:ml-60">
          <header className="h-14 shrink-0 flex items-center gap-2 px-4 lg:px-6 border-b border-border bg-card">
            <button onClick={() => setSidebarOpen(true)} aria-label="Open menu"
              className="lg:hidden -ml-1.5 w-8 h-8 inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted">
              <Menu size={18} />
            </button>
            <nav className="flex items-center gap-1.5 text-[13px] min-w-0" aria-label="Breadcrumb">
              <span className="text-muted-foreground hidden sm:inline">Admin</span>
              <span className="text-muted-foreground/60 hidden sm:inline">/</span>
              <span className="text-muted-foreground hidden sm:inline">{NAV_ITEMS.find(n => n.id === activeTab)?.section}</span>
              <span className="text-muted-foreground/60 hidden sm:inline">/</span>
              <span className="font-medium text-foreground truncate">{NAV_ITEMS.find(n => n.id === activeTab)?.label ?? 'Dashboard'}</span>
            </nav>
          </header>

          <main className="flex-1 min-h-0 overflow-y-auto">
            <div className="h-full p-4 md:p-6">
            <ComponentErrorBoundary fallbackTitle="This tab encountered an error while rendering">
            <AnimatePresence mode="wait">
              {activeTab === 'dashboard' && (
                <DashboardTab setActiveTab={setActiveTab} setSelectedEventId={setSelectedEventId} />
              )}

              {activeTab === 'registrations' && (
                <RegistrationsTab
                  eventId={selectedEventId}
                  setEventId={setSelectedEventId}
                  showToast={showToast}
                  openConfirm={openConfirm}
                />
              )}

              {activeTab === 'createEvent' && (
                <CreateEventTab
                  showToast={showToast}
                  onCreated={(id, next) => {
                    if (next === 'form') { setBuilderEventId(id); setActiveTab('formBuilder'); }
                    else setActiveTab('manageEvents');
                  }}
                />
              )}

              {activeTab === 'formBuilder' && (
                <FormBuilderTab
                  eventId={builderEventId}
                  setEventId={setBuilderEventId}
                  onEditEvent={() => setActiveTab('manageEvents')}
                  showToast={showToast}
                  openConfirm={openConfirm}
                />
              )}


              {activeTab === 'manageEvents' && (
                <ManageEventsTab
                  showToast={showToast}
                  openConfirm={openConfirm}
                  onCreate={() => setActiveTab('createEvent')}
                  openRegistrations={(id) => { setSelectedEventId(id); setActiveTab('registrations'); }}
                  openFormBuilder={(id) => { setBuilderEventId(id); setActiveTab('formBuilder'); }}
                />
              )}

              {activeTab === 'manageMembers' && (
                <ManageMembersProjectsTab showToast={showToast} openConfirm={openConfirm} />
              )}

              {activeTab === 'pastEvents' && (
                <PastEventsAchievementsTab showToast={showToast} openConfirm={openConfirm} />
              )}

              {activeTab === 'manageNews' && (
                <ManageNewsResourcesTab showToast={showToast} openConfirm={openConfirm} />
              )}

              {activeTab === 'manageWeeklyVeneza' && (
                <ManageWeeklyVenezaTab showToast={showToast} openConfirm={openConfirm} />
              )}

              {activeTab === 'manageHomepage' && (
                <ManageHomepageTab showToast={showToast} openConfirm={openConfirm} />
              )}

              {activeTab === 'chatbotAnalytics' && (
                <motion.div key="chatbotAnalytics" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <ChatbotAnalytics getAuthHeaders={getAuthHeaders} />
                </motion.div>
              )}

              {activeTab === 'analytics' && (
                <motion.div key="analytics" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <AnalyticsTab />
                </motion.div>
              )}

              {activeTab === 'roadmapProgress' && (
                <motion.div key="roadmapProgress" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <RoadmapProgressTab showToast={showToast} />
                </motion.div>
              )}
            </AnimatePresence>
            </ComponentErrorBoundary>
            </div>
          </main>
        </div>
      </div>

      {/* ── Toast ────────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {toast.isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.92 }}
            className={`fixed bottom-6 right-6 z-[100] flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-2xl max-w-sm ${
              toast.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/30 text-emerald-300'
                : toast.type === 'error'
                ? 'bg-rose-950/90 border-rose-500/30 text-rose-300'
                : 'bg-indigo-950/90 border-indigo-500/30 text-indigo-300'
            }`}
            style={{ backdropFilter: 'blur(16px)' }}
          >
            <span className={`w-2 h-2 rounded-full shrink-0 ${
              toast.type === 'success' ? 'bg-emerald-400' : toast.type === 'error' ? 'bg-rose-400' : 'bg-indigo-400'
            }`} />
            <span className="text-[12px] font-medium flex-1">{toast.message}</span>
            <button
              onClick={() => setToast(prev => ({ ...prev, isOpen: false }))}
              className="text-current/40 hover:text-current/80 transition-colors text-sm ml-1"
            >✕</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Confirm Modal ─────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {confirmModal.isOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="alertdialog" aria-modal="true">
            <div onClick={() => !isConfirming && setConfirmModal(prev => ({ ...prev, isOpen: false }))}
              className="fixed inset-0 bg-foreground/25" />
            <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.12 }}
              className="relative w-full max-w-sm rounded-lg bg-card border border-border p-5 shadow-xl">
              <h3 className="text-[15px] font-semibold text-foreground">{confirmModal.title}</h3>
              <p className="text-[13px] text-muted-foreground mt-1.5 leading-relaxed">{confirmModal.message}</p>
              <div className="flex justify-end gap-2 mt-5">
                <button disabled={isConfirming}
                  onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                  className="h-8 px-3 text-xs font-medium rounded-md border border-border bg-card text-foreground hover:bg-muted disabled:opacity-50">
                  Cancel
                </button>
                <button disabled={isConfirming} autoFocus
                  onClick={async () => {
                    setIsConfirming(true);
                    try { await confirmModal.onConfirm(); }
                    finally { setIsConfirming(false); setConfirmModal(prev => ({ ...prev, isOpen: false })); }
                  }}
                  className={`h-8 px-3 text-xs font-medium rounded-md text-white inline-flex items-center gap-1.5 disabled:opacity-60 ${
                    confirmModal.isDestructive ? 'bg-danger hover:bg-danger/90' : 'bg-foreground hover:bg-foreground/90'
                  }`}>
                  {isConfirming && <Loader2 size={12} className="animate-spin" />}
                  Confirm
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </>
  );
};

export default Admin;
