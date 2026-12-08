import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { AlertCircle, CalendarDays, Image as ImageIcon, Loader2, Pencil, Plus, Trash2, Upload } from "lucide-react";

import {
  AdminModal,
  AdminPageHeader,
  adminCardClass,
  adminFieldClass,
  adminFilterTabClass,
  adminLabelClass,
  adminTableHeadClass,
  adminTextareaClass,
} from "@/components/admin/admin-ui";
import { buttonStyles } from "@/components/ui/button";
import { api, type EventItem, type EventInput, type NewsItem, type Tournament } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatDate, formatDateTime } from "@/lib/format";
import { resizeImageFile } from "@/lib/image";
import { cn } from "@/lib/utils";

type Tab = "news" | "events";

type NewsForm = {
  title: string;
  category: string;
  tournamentId: string;
  excerpt: string;
  body: string;
  imageUrl: string;
  published: boolean;
  publishedAt: string;
};
type EventForm = {
  title: string;
  category: string;
  description: string;
  startDate: string;
  endDate: string;
  city: string;
  venue: string;
  imageUrl: string;
  published: boolean;
};

const emptyNews: NewsForm = {
  title: "",
  category: "Tournament",
  tournamentId: "",
  excerpt: "",
  body: "",
  imageUrl: "",
  published: true,
  publishedAt: "",
};
const emptyEvent: EventForm = {
  title: "",
  category: "Event",
  description: "",
  startDate: "",
  endDate: "",
  city: "",
  venue: "",
  imageUrl: "",
  published: true,
};

export function AdminNewsPage() {
  const { token, user } = useAuth();
  const canManage = Boolean(user?.roles.some((role) => ["super_admin", "tournament_admin"].includes(role)));
  const [tab, setTab] = useState<Tab>("news");
  const [news, setNews] = useState<NewsItem[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [newsModal, setNewsModal] = useState(false);
  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);
  const [newsForm, setNewsForm] = useState<NewsForm>(emptyNews);
  const [newsError, setNewsError] = useState<string | null>(null);
  const [newsSaving, setNewsSaving] = useState(false);

  const [eventModal, setEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [eventForm, setEventForm] = useState<EventForm>(emptyEvent);
  const [eventError, setEventError] = useState<string | null>(null);
  const [eventSaving, setEventSaving] = useState(false);
  const newsImageRef = useRef<HTMLInputElement>(null);
  const eventImageRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    if (!token) return;
    setLoading(true);
    Promise.all([api.adminNews(token), api.adminEvents(token), api.tournaments().catch(() => [])])
      .then(([nextNews, nextEvents, nextTournaments]) => {
        if (!active) return;
        setNews(nextNews);
        setEvents(nextEvents);
        setTournaments(nextTournaments);
      })
      .catch(() => {
        if (!active) return;
        setNews([]);
        setEvents([]);
        setTournaments([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey, token]);

  const sortedNews = useMemo(() => news, [news]);
  const sortedEvents = useMemo(
    () => [...events].sort((a, b) => new Date(b.startDate ?? 0).getTime() - new Date(a.startDate ?? 0).getTime()),
    [events],
  );

  const openCreateNews = () => {
    setEditingNews(null);
    setNewsForm(emptyNews);
    setNewsError(null);
    setNewsModal(true);
  };
  const openEditNews = (item: NewsItem) => {
    setEditingNews(item);
    setNewsForm({
      title: item.title,
      category: item.category,
      tournamentId: item.tournamentId ?? "",
      excerpt: item.excerpt ?? "",
      body: item.body ?? "",
      imageUrl: item.imageUrl ?? "",
      published: item.published,
      publishedAt: item.publishedAt ? item.publishedAt.slice(0, 10) : "",
    });
    setNewsError(null);
    setNewsModal(true);
  };
  const handleNewsImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const imageUrl = await resizeImageFile(file, 1200);
      setNewsForm((current) => ({ ...current, imageUrl }));
    } catch (caught) {
      setNewsError(caught instanceof Error ? caught.message : "Could not process image.");
    }
  };
  const handleEventImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const imageUrl = await resizeImageFile(file, 1200);
      setEventForm((current) => ({ ...current, imageUrl }));
    } catch (caught) {
      setEventError(caught instanceof Error ? caught.message : "Could not process image.");
    }
  };
  const saveNews = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;
    setNewsSaving(true);
    setNewsError(null);
    const payload = {
      title: newsForm.title.trim(),
      category: newsForm.category.trim() || "News",
      tournamentId: newsForm.tournamentId || null,
      excerpt: newsForm.excerpt.trim() || undefined,
      body: newsForm.body.trim() || undefined,
      imageUrl: newsForm.imageUrl || undefined,
      published: newsForm.published,
      publishedAt: newsForm.publishedAt ? new Date(`${newsForm.publishedAt}T00:00:00`).toISOString() : undefined,
    };
    try {
      if (editingNews) await api.updateNews(token, editingNews.id, payload);
      else await api.createNews(token, payload);
      setNewsModal(false);
      setReloadKey((key) => key + 1);
      window.dispatchEvent(new Event("acticos:data-updated"));
    } catch (caught) {
      setNewsError(caught instanceof Error ? caught.message : "Unable to save news.");
    } finally {
      setNewsSaving(false);
    }
  };
  const deleteNews = async (item: NewsItem) => {
    if (!token) return;
    if (!window.confirm(`Delete article "${item.title}"?`)) return;
    setActionError(null);
    try {
      await api.deleteNews(token, item.id);
      setNews((rows) => rows.filter((row) => row.id !== item.id));
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Unable to delete news.");
    }
  };

  const openCreateEvent = () => {
    setEditingEvent(null);
    setEventForm(emptyEvent);
    setEventError(null);
    setEventModal(true);
  };
  const openEditEvent = (item: EventItem) => {
    setEditingEvent(item);
    setEventForm({
      title: item.title,
      category: item.category,
      description: item.description ?? "",
      startDate: item.startDate ?? "",
      endDate: item.endDate ?? "",
      city: item.city ?? "",
      venue: item.venue ?? "",
      imageUrl: item.imageUrl ?? "",
      published: item.published,
    });
    setEventError(null);
    setEventModal(true);
  };
  const saveEvent = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;
    setEventSaving(true);
    setEventError(null);
    const payload: EventInput = {
      title: eventForm.title.trim(),
      category: eventForm.category.trim() || "Event",
      description: eventForm.description.trim() || undefined,
      startDate: eventForm.startDate || undefined,
      endDate: eventForm.endDate || undefined,
      city: eventForm.city.trim() || undefined,
      venue: eventForm.venue.trim() || undefined,
      imageUrl: eventForm.imageUrl || undefined,
      published: eventForm.published,
    };
    try {
      if (editingEvent) await api.updateEvent(token, editingEvent.id, payload);
      else await api.createEvent(token, payload);
      setEventModal(false);
      setReloadKey((key) => key + 1);
      window.dispatchEvent(new Event("acticos:data-updated"));
    } catch (caught) {
      setEventError(caught instanceof Error ? caught.message : "Unable to save event.");
    } finally {
      setEventSaving(false);
    }
  };
  const deleteEvent = async (item: EventItem) => {
    if (!token) return;
    if (!window.confirm(`Delete event "${item.title}"?`)) return;
    setActionError(null);
    try {
      await api.deleteEvent(token, item.id);
      setEvents((rows) => rows.filter((row) => row.id !== item.id));
      window.dispatchEvent(new Event("acticos:data-updated"));
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Unable to delete event.");
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1500px]">
      <AdminPageHeader
        eyebrow="Content"
        title="News & Events"
        description="Publish news, announcements and upcoming event listings."
        actions={
          canManage ? (
            <button
              type="button"
              onClick={tab === "news" ? openCreateNews : openCreateEvent}
              className={buttonStyles({ size: "md", className: "px-5" })}
            >
              <Plus className="h-4 w-4" />
              {tab === "news" ? "New article" : "New event"}
            </button>
          ) : null
        }
      />

      {actionError ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {actionError}
        </div>
      ) : null}

      <div className="mt-6 flex gap-2">
        {([
          ["news", "News", news.length],
          ["events", "Events", events.length],
        ] as const).map(([key, label, count]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={adminFilterTabClass(tab === key)}
          >
            {label}
            <span className={cn("ml-2 text-[11px] tabular-nums", tab === key ? "text-white/65" : "text-ink-soft")}>
              {count}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className={cn("mt-6 flex items-center justify-center p-14 text-sm text-ink-soft", adminCardClass)}>
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-ink" />
          Loading content…
        </div>
      ) : (
        <div className={cn("mt-6 overflow-hidden", adminCardClass)}>
          {tab === "news" ? (
            sortedNews.length === 0 ? (
              <EmptyState label="No news articles" description="Create your first article to publish it on the public site." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm md:min-w-[860px]">
                  <thead className={adminTableHeadClass}>
                    <tr>
                      <th className="px-5 py-3 font-semibold">Article</th>
                      <th className="px-3 py-3 font-semibold">Category</th>
                      <th className="hidden px-3 py-3 font-semibold lg:table-cell">Tournament</th>
                      <th className="hidden px-3 py-3 font-semibold md:table-cell">Published</th>
                      {canManage ? <th className="px-5 py-3 text-right font-semibold">Actions</th> : null}
                    </tr>
                  </thead>
                  <tbody>
                    {sortedNews.map((item, index) => (
                      <tr
                        key={item.id}
                        className={cn(index > 0 && "border-t border-line", "transition-colors hover:bg-surface/60")}
                      >
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-ink">{item.title}</p>
                          <p className="line-clamp-1 text-xs text-ink-soft">{item.excerpt ?? "—"}</p>
                        </td>
                        <td className="px-3 py-3.5">
                          <span className="rounded-md bg-accent/25 px-2.5 py-1 text-[11px] font-semibold text-ink ring-1 ring-accent/50">
                            {item.category}
                          </span>
                        </td>
                        <td className="hidden px-3 py-3.5 text-ink-soft lg:table-cell">
                          {item.tournamentId
                            ? tournaments.find((tournament) => tournament.id === item.tournamentId)?.name ?? "—"
                            : "All tournaments"}
                        </td>
                        <td className="hidden px-3 py-3.5 text-ink-soft tabular-nums md:table-cell">
                          {formatDateTime(item.publishedAt)}
                        </td>
                        {canManage ? (
                          <td className="px-5 py-3.5">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => openEditNews(item)}
                                aria-label={`Edit ${item.title}`}
                                className="grid h-8 w-8 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-surface hover:text-ink"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void deleteNews(item)}
                                aria-label={`Delete ${item.title}`}
                                className="grid h-8 w-8 place-items-center rounded-lg text-red-500 transition-colors hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        ) : null}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : sortedEvents.length === 0 ? (
            <EmptyState label="No events" description="Add an event to show it on the public calendar." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm md:min-w-[760px]">
                <thead className={adminTableHeadClass}>
                  <tr>
                    <th className="px-5 py-3 font-semibold">Event</th>
                    <th className="px-3 py-3 font-semibold">Category</th>
                    <th className="hidden px-3 py-3 font-semibold md:table-cell">City</th>
                    <th className="px-3 py-3 font-semibold">Date</th>
                    <th className="px-3 py-3 font-semibold">Status</th>
                    {canManage ? <th className="px-5 py-3 text-right font-semibold">Actions</th> : null}
                  </tr>
                </thead>
                <tbody>
                  {sortedEvents.map((item, index) => (
                    <tr
                      key={item.id}
                      className={cn(index > 0 && "border-t border-line", "transition-colors hover:bg-surface/60")}
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-ink">{item.title}</p>
                        <p className="text-xs text-ink-soft">{item.venue ?? "Venue TBA"}</p>
                      </td>
                      <td className="px-3 py-3.5 text-ink-soft">{item.category}</td>
                      <td className="hidden px-3 py-3.5 text-ink-soft md:table-cell">{item.city ?? "—"}</td>
                      <td className="px-3 py-3.5">
                        <span className="inline-flex items-center gap-1.5 text-ink-soft tabular-nums">
                          <CalendarDays className="h-3.5 w-3.5 text-ink-soft" />
                          {formatDate(item.startDate)}
                          {item.endDate && item.endDate !== item.startDate ? ` – ${formatDate(item.endDate)}` : ""}
                        </span>
                      </td>
                      <td className="px-3 py-3.5">
                        <span
                          className={cn(
                            "rounded-md px-2.5 py-1 text-[11px] font-semibold ring-1",
                            item.published
                              ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                              : "bg-surface text-ink-soft ring-line",
                          )}
                        >
                          {item.published ? "Published" : "Draft"}
                        </span>
                      </td>
                      {canManage ? (
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => openEditEvent(item)}
                              aria-label={`Edit ${item.title}`}
                              className="grid h-8 w-8 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-surface hover:text-ink"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void deleteEvent(item)}
                              aria-label={`Delete ${item.title}`}
                              className="grid h-8 w-8 place-items-center rounded-lg text-red-500 transition-colors hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <AdminModal
        open={newsModal}
        title={editingNews ? "Edit article" : "New article"}
        description="Publish news and announcements on the public site."
        onClose={() => setNewsModal(false)}
      >
        {newsError ? <ModalError message={newsError} /> : null}
        <form className="space-y-4" onSubmit={saveNews}>
          <div>
            <label htmlFor="news-title" className={adminLabelClass}>
              Title
            </label>
            <input
              id="news-title"
              required
              value={newsForm.title}
              onChange={(event) => setNewsForm({ ...newsForm, title: event.target.value })}
              className={adminFieldClass}
            />
          </div>
          <div>
            <p className={adminLabelClass}>Cover image</p>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="grid h-20 w-32 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-surface">
                {newsForm.imageUrl ? (
                  <img src={newsForm.imageUrl} alt="News cover" className="h-full w-full object-cover" />
                ) : (
                  <ImageIcon className="h-6 w-6 text-ink-soft/50" />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input ref={newsImageRef} type="file" accept="image/*" onChange={handleNewsImage} className="hidden" />
                <button
                  type="button"
                  onClick={() => newsImageRef.current?.click()}
                  className={buttonStyles({ variant: "outline", size: "sm" })}
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload image
                </button>
                {newsForm.imageUrl ? (
                  <button
                    type="button"
                    onClick={() => setNewsForm({ ...newsForm, imageUrl: "" })}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                ) : null}
              </div>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="news-category" className={adminLabelClass}>
                Category
              </label>
              <input
                id="news-category"
                value={newsForm.category}
                onChange={(event) => setNewsForm({ ...newsForm, category: event.target.value })}
                className={adminFieldClass}
              />
            </div>
            <div>
              <label htmlFor="news-tournament" className={adminLabelClass}>
                Tournament
              </label>
              <select
                id="news-tournament"
                value={newsForm.tournamentId}
                onChange={(event) => setNewsForm({ ...newsForm, tournamentId: event.target.value })}
                className={adminFieldClass}
              >
                <option value="">All tournaments</option>
                {tournaments.map((tournament) => (
                  <option key={tournament.id} value={tournament.id}>
                    {tournament.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="news-date" className={adminLabelClass}>
              Publish date
            </label>
            <input
              id="news-date"
              type="date"
              value={newsForm.publishedAt}
              onChange={(event) => setNewsForm({ ...newsForm, publishedAt: event.target.value })}
              className={adminFieldClass}
            />
          </div>
          <div>
            <label htmlFor="news-excerpt" className={adminLabelClass}>
              Excerpt
            </label>
            <textarea
              id="news-excerpt"
              rows={2}
              value={newsForm.excerpt}
              onChange={(event) => setNewsForm({ ...newsForm, excerpt: event.target.value })}
              className={adminTextareaClass}
            />
          </div>
          <div>
            <label htmlFor="news-body" className={adminLabelClass}>
              Body
            </label>
            <textarea
              id="news-body"
              rows={5}
              value={newsForm.body}
              onChange={(event) => setNewsForm({ ...newsForm, body: event.target.value })}
              className={adminTextareaClass}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-ink-soft">
            <input
              type="checkbox"
              checked={newsForm.published}
              onChange={(event) => setNewsForm({ ...newsForm, published: event.target.checked })}
              className="h-4 w-4 rounded border-line accent-ink"
            />
            Publish this article
          </label>
          <ModalActions
            onCancel={() => setNewsModal(false)}
            saving={newsSaving}
            label={editingNews ? "Save changes" : "Publish article"}
          />
        </form>
      </AdminModal>

      <AdminModal
        open={eventModal}
        title={editingEvent ? "Edit event" : "New event"}
        description="Add an event to the platform calendar."
        onClose={() => setEventModal(false)}
      >
        {eventError ? <ModalError message={eventError} /> : null}
        <form className="space-y-4" onSubmit={saveEvent}>
          <div>
            <label htmlFor="event-title" className={adminLabelClass}>
              Event title
            </label>
            <input
              id="event-title"
              required
              value={eventForm.title}
              onChange={(event) => setEventForm({ ...eventForm, title: event.target.value })}
              className={adminFieldClass}
            />
          </div>
          <div>
            <p className={adminLabelClass}>Cover image</p>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="grid h-20 w-32 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-surface">
                {eventForm.imageUrl ? (
                  <img src={eventForm.imageUrl} alt="Event cover" className="h-full w-full object-cover" />
                ) : (
                  <ImageIcon className="h-6 w-6 text-ink-soft/50" />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input ref={eventImageRef} type="file" accept="image/*" onChange={handleEventImage} className="hidden" />
                <button
                  type="button"
                  onClick={() => eventImageRef.current?.click()}
                  className={buttonStyles({ variant: "outline", size: "sm" })}
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload image
                </button>
                {eventForm.imageUrl ? (
                  <button
                    type="button"
                    onClick={() => setEventForm({ ...eventForm, imageUrl: "" })}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                ) : null}
              </div>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="event-category" className={adminLabelClass}>
                Category
              </label>
              <input
                id="event-category"
                value={eventForm.category}
                onChange={(event) => setEventForm({ ...eventForm, category: event.target.value })}
                className={adminFieldClass}
              />
            </div>
            <div>
              <label htmlFor="event-city" className={adminLabelClass}>
                City
              </label>
              <input
                id="event-city"
                value={eventForm.city}
                onChange={(event) => setEventForm({ ...eventForm, city: event.target.value })}
                className={adminFieldClass}
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="event-start" className={adminLabelClass}>
                Start date
              </label>
              <input
                id="event-start"
                type="date"
                value={eventForm.startDate}
                onChange={(event) => setEventForm({ ...eventForm, startDate: event.target.value })}
                className={adminFieldClass}
              />
            </div>
            <div>
              <label htmlFor="event-end" className={adminLabelClass}>
                End date
              </label>
              <input
                id="event-end"
                type="date"
                value={eventForm.endDate}
                onChange={(event) => setEventForm({ ...eventForm, endDate: event.target.value })}
                className={adminFieldClass}
              />
            </div>
          </div>
          <div>
            <label htmlFor="event-venue" className={adminLabelClass}>
              Venue
            </label>
            <input
              id="event-venue"
              value={eventForm.venue}
              onChange={(event) => setEventForm({ ...eventForm, venue: event.target.value })}
              className={adminFieldClass}
            />
          </div>
          <div>
            <label htmlFor="event-description" className={adminLabelClass}>
              Description
            </label>
            <textarea
              id="event-description"
              rows={3}
              value={eventForm.description}
              onChange={(event) => setEventForm({ ...eventForm, description: event.target.value })}
              className={adminTextareaClass}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-ink-soft">
            <input
              type="checkbox"
              checked={eventForm.published}
              onChange={(event) => setEventForm({ ...eventForm, published: event.target.checked })}
              className="h-4 w-4 rounded border-line accent-ink"
            />
            Publish this event
          </label>
          <ModalActions
            onCancel={() => setEventModal(false)}
            saving={eventSaving}
            label={editingEvent ? "Save changes" : "Create event"}
          />
        </form>
      </AdminModal>
    </div>
  );
}

function EmptyState({ label, description }: { label: string; description: string }) {
  return (
    <div className="p-12 text-center">
      <p className="font-display text-2xl font-bold text-ink">{label}</p>
      <p className="mt-2 text-sm text-ink-soft">{description}</p>
    </div>
  );
}

function ModalError({ message }: { message: string }) {
  return (
    <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      {message}
    </div>
  );
}

function ModalActions({ onCancel, saving, label }: { onCancel: () => void; saving: boolean; label: string }) {
  return (
    <div className="flex items-center justify-end gap-3 border-t border-line pt-4">
      <button type="button" onClick={onCancel} className={buttonStyles({ variant: "outline", size: "md" })}>
        Cancel
      </button>
      <button type="submit" disabled={saving} className={buttonStyles({ size: "md" })}>
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {label}
      </button>
    </div>
  );
}
