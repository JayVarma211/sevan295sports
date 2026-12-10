import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Loader2, Save } from "lucide-react";

import {
  AdminPageHeader,
  adminCardClass,
  adminFieldClass,
  adminLabelClass,
} from "@/components/admin/admin-ui";
import { buttonStyles } from "@/components/ui/button";
import { api, type FooterSettings } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

const defaultFooter: FooterSettings = {
  email: "acticossportsandevents@gmail.com",
  phone: "+91 99303 44130",
  addressLine1: "B-202, Raj Heights, MG Road, Vora Colony,",
  addressLine2: "Kandivali West, Mumbai 400067",
};

export function AdminSettingsPage() {
  const { token, user } = useAuth();
  const canManage = Boolean(user?.roles.some((role) => ["super_admin", "tournament_admin"].includes(role)));
  const [form, setForm] = useState<FooterSettings>(defaultFooter);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .footerSettings()
      .then((next) => {
        if (active) setForm({ ...defaultFooter, ...next });
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const next = await api.updateFooterSettings(token, form);
      setForm({ ...defaultFooter, ...next });
      setSaved(true);
      window.dispatchEvent(new Event("acticos:data-updated"));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save footer settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1100px]">
      <AdminPageHeader
        eyebrow="System"
        title="Site Settings"
        description="Update the contact details shown in the website footer. Changes appear across the site as soon as you save."
      />

      {error ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      ) : null}

      {saved ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          Footer details saved. The public footer has been updated.
        </div>
      ) : null}

      {loading ? (
        <div className={cn("mt-6 flex items-center justify-center p-14 text-sm text-ink-soft", adminCardClass)}>
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-ink" />
          Loading settings…
        </div>
      ) : (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.3fr_1fr]">
          <form className={cn("p-6", adminCardClass)} onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="footer-email" className={adminLabelClass}>
                  Email address
                </label>
                <input
                  id="footer-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  className={adminFieldClass}
                />
              </div>
              <div>
                <label htmlFor="footer-phone" className={adminLabelClass}>
                  Phone number
                </label>
                <input
                  id="footer-phone"
                  required
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                  className={adminFieldClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="footer-address1" className={adminLabelClass}>
                  Address line 1
                </label>
                <input
                  id="footer-address1"
                  required
                  value={form.addressLine1}
                  onChange={(event) => setForm({ ...form, addressLine1: event.target.value })}
                  className={adminFieldClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="footer-address2" className={adminLabelClass}>
                  Address line 2
                </label>
                <input
                  id="footer-address2"
                  value={form.addressLine2}
                  onChange={(event) => setForm({ ...form, addressLine2: event.target.value })}
                  className={adminFieldClass}
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-5">
              <p className="text-xs text-ink-soft">These details appear in the footer on every page.</p>
              <button
                type="submit"
                disabled={saving || !canManage}
                className={buttonStyles({ size: "md", className: "shrink-0" })}
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save footer details
              </button>
            </div>
          </form>

          <div className="rounded-2xl border border-white/10 bg-ink p-6 text-white">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/45">Footer preview</p>
            <div className="mt-5 space-y-2 text-sm text-white/75">
              <p className="font-display text-base font-bold text-white">ACTICOS Sports and Events</p>
              <a href={`mailto:${form.email}`} className="block break-words text-white/70">
                {form.email}
              </a>
              <p className="text-white/70">{form.phone}</p>
              <p className="leading-relaxed text-white/55">
                {form.addressLine1}
                {form.addressLine2 ? (
                  <>
                    <br />
                    {form.addressLine2}
                  </>
                ) : null}
              </p>
            </div>
            <div className="mt-6 border-t border-white/10 pt-4 text-[11px] text-white/40">
              Saved details are stored in the site database and served to every visitor.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
