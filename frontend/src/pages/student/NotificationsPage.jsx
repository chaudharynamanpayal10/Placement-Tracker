import { useCallback, useEffect, useState } from 'react';
import { Bell, CheckCheck, Megaphone, Plus, Trash2 } from 'lucide-react';
import { notificationService } from '../../services/notificationService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { DEFAULT_BRANCHES, ROLES } from '../../utils/constants';
import { formatRelativeTime, getErrorMessage } from '../../utils/formatters';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { TableSkeleton } from '../../components/common/Skeleton';

export default function NotificationsPage() {
  const { user, setUnreadCount } = useAuth();
  const toast = useToast();
  const isStaff = user?.role === ROLES.OFFICER || user?.role === ROLES.SUPER_ADMIN;

  const [tab, setTab] = useState(isStaff ? 'announcements' : 'notifications');
  const [notifications, setNotifications] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    content: '',
    priority: 'important',
    targetBranches: [],
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [notifRes, annRes] = await Promise.all([
        notificationService.getAll({ limit: 50 }),
        notificationService.getAnnouncements(),
      ]);
      setNotifications(notifRes.notifications || []);
      setAnnouncements(annRes.announcements || []);
      if (typeof notifRes.unreadCount === 'number') {
        setUnreadCount(notifRes.unreadCount);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [setUnreadCount, toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handlePublishAnnouncement = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      toast.error('Title and content are required.');
      return;
    }
    setSubmitting(true);
    try {
      await notificationService.createAnnouncement(form);
      toast.success('Announcement published and students notified!');
      setModalOpen(false);
      setForm({ title: '', content: '', priority: 'important', targetBranches: [] });
      fetchData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    try {
      await notificationService.deleteAnnouncement(id);
      setAnnouncements((prev) => prev.filter((a) => a._id !== id));
      toast.success('Announcement removed.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const toggleBranch = (b) => {
    setForm((prev) => ({
      ...prev,
      targetBranches: prev.targetBranches.includes(b)
        ? prev.targetBranches.filter((x) => x !== b)
        : [...prev.targetBranches, b],
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-white">
            Notifications &amp; Announcements
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Stay updated on drive launches, shortlists, interviews, and official TPO notices.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {tab === 'notifications' && notifications.some((n) => !n.isRead) && (
            <button type="button" onClick={handleMarkAllRead} className="btn-secondary">
              <CheckCheck className="h-4 w-4" />
              Mark All Read
            </button>
          )}
          {isStaff && (
            <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
              <Plus className="h-4 w-4" />
              Publish Announcement
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setTab('notifications')}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
            tab === 'notifications'
              ? 'border-royal-600 text-royal-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          Notifications ({notifications.filter((n) => !n.isRead).length} unread)
        </button>
        <button
          type="button"
          onClick={() => setTab('announcements')}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
            tab === 'announcements'
              ? 'border-royal-600 text-royal-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          Placement Announcements ({announcements.length})
        </button>
      </div>

      {loading ? (
        <TableSkeleton rows={4} cols={2} />
      ) : tab === 'notifications' ? (
        notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications"
            description="You have no notifications right now."
          />
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n._id}
                className={`card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center ${
                  !n.isRead ? 'border-l-4 border-l-royal-600 bg-royal-50/30 dark:bg-royal-950/20' : ''
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{n.title}</h3>
                    {!n.isRead && (
                      <span className="rounded-full bg-royal-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        New
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{n.message}</p>
                  <p className="mt-1 text-xs text-slate-400">{formatRelativeTime(n.createdAt)}</p>
                </div>
                {!n.isRead && (
                  <button
                    type="button"
                    onClick={() => handleMarkRead(n._id)}
                    className="btn-secondary shrink-0 px-3 py-1.5 text-xs"
                  >
                    Mark as Read
                  </button>
                )}
              </div>
            ))}
          </div>
        )
      ) : announcements.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No announcements published"
          description="Official notices from the placement cell will appear here."
        />
      ) : (
        <div className="space-y-4">
          {announcements.map((a) => (
            <div key={a._id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
                        a.priority === 'urgent'
                          ? 'bg-rose-100 text-rose-700'
                          : a.priority === 'important'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {a.priority}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {a.title}
                    </h3>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">
                    {a.content}
                  </p>
                  <p className="mt-3 text-xs text-slate-400">
                    Posted by {a.createdBy?.name || 'Placement Cell'} &bull;{' '}
                    {formatRelativeTime(a.createdAt)}
                    {a.targetBranches?.length > 0 && ` • Branches: ${a.targetBranches.join(', ')}`}
                  </p>
                </div>
                {isStaff && (
                  <button
                    type="button"
                    onClick={() => handleDeleteAnnouncement(a._id)}
                    className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                    aria-label="Delete announcement"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Publish Placement Announcement"
      >
        <form onSubmit={handlePublishAnnouncement} className="space-y-4">
          <div>
            <label className="label-text">Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-field"
              placeholder="e.g., Pre-Placement Talk Schedule"
            />
          </div>
          <div>
            <label className="label-text">Priority</label>
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              className="input-field"
            >
              <option value="normal">Normal</option>
              <option value="important">Important</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
          <div>
            <label className="label-text">Target Branches (leave empty for all)</label>
            <div className="flex flex-wrap gap-2">
              {DEFAULT_BRANCHES.map((b) => (
                <button
                  type="button"
                  key={b}
                  onClick={() => toggleBranch(b)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                    form.targetBranches.includes(b)
                      ? 'border-royal-600 bg-royal-600 text-white'
                      : 'border-slate-300 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label-text">Message Content *</label>
            <textarea
              rows={4}
              required
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="input-field"
              placeholder="Write announcement details..."
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Publishing...' : 'Publish'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
