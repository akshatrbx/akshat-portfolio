import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import { COMMISSION_PROJECT_TYPES, DISCORD_HANDLE } from '../data/seed';
import type { AvailabilityStatus, InquiryLog } from '../types';
import { isValidDiscordWebhookUrl, sendCommissionWebhook } from '../utils/discord';

interface CommissionFormProps {
  webhookUrl: string;
  availability: AvailabilityStatus;
  preselectedProjectType: string;
  onInquiryLogged: (entry: InquiryLog) => void;
  onOpenAdmin: () => void;
}

export function CommissionForm({
  webhookUrl,
  availability,
  preselectedProjectType,
  onInquiryLogged,
  onOpenAdmin,
}: CommissionFormProps) {
  const [discordUsername, setDiscordUsername] = useState('');
  const [robloxLink, setRobloxLink] = useState('');
  const [projectType, setProjectType] = useState<string>(COMMISSION_PROJECT_TYPES[0]);
  const [budget, setBudget] = useState('');
  const [deadline, setDeadline] = useState('');
  const [details, setDetails] = useState('');

  const [errors, setErrors] = useState<{ discordUsername?: string; details?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    kind: 'success' | 'error';
    title: string;
    body: string;
  } | null>(null);

  useEffect(() => {
    if (preselectedProjectType) {
      setProjectType(preselectedProjectType);
    }
  }, [preselectedProjectType]);

  const validate = () => {
    const nextErrors: { discordUsername?: string; details?: string } = {};
    if (!discordUsername.trim()) {
      nextErrors.discordUsername = 'Discord username is required so Akshat can reach you.';
    }
    if (!details.trim()) {
      nextErrors.details = 'Share a short summary of your project or animation needs.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    if (!validate()) return;

    setSubmitting(true);

    const trimmedPayload = {
      discordUsername: discordUsername.trim(),
      robloxLink: robloxLink.trim(),
      projectType,
      budget: budget.trim(),
      deadline: deadline.trim(),
      details: details.trim(),
    };

    const timestamp = new Date().toISOString();
    const entryId = `inq-${Date.now()}`;

    if (!isValidDiscordWebhookUrl(webhookUrl)) {
      const logEntry: InquiryLog = {
        id: entryId,
        ...trimmedPayload,
        timestamp,
        status: 'Logged (No Webhook)',
        errorMessage: 'Discord Webhook URL is not configured yet.',
      };
      onInquiryLogged(logEntry);
      setSubmitting(false);
      setStatusMessage({
        kind: 'error',
        title: 'Webhook URL Not Configured Yet',
        body: `Your request was saved to the Admin Inquiries Log, but it could not be delivered to Discord because no valid Webhook URL is set yet. Please configure one in Admin, or message ${DISCORD_HANDLE} directly on Discord.`,
      });
      return;
    }

    const result = await sendCommissionWebhook(webhookUrl, trimmedPayload);

    if (result.ok) {
      onInquiryLogged({
        id: entryId,
        ...trimmedPayload,
        timestamp,
        status: 'Sent to Discord',
      });
      setStatusMessage({
        kind: 'success',
        title: 'Commission Request Sent',
        body: `Thanks, ${trimmedPayload.discordUsername}. Your brief has been delivered to Akshat via Discord. Expect a reply soon from ${DISCORD_HANDLE}.`,
      });
      setDiscordUsername('');
      setRobloxLink('');
      setBudget('');
      setDeadline('');
      setDetails('');
      setErrors({});
    } else {
      onInquiryLogged({
        id: entryId,
        ...trimmedPayload,
        timestamp,
        status: 'Webhook Failed',
        errorMessage: result.error,
      });
      setStatusMessage({
        kind: 'error',
        title: 'Could Not Reach Discord Webhook',
        body: `Your inquiry was safely saved in the Admin log, but the webhook request failed (${result.error ?? 'unknown error'}). You can also message ${DISCORD_HANDLE} directly on Discord.`,
      });
    }

    setSubmitting(false);
  };

  return (
    <section
      id="commission"
      className="border-b border-[#1F2632] bg-[#090B0E] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1280px] px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Left editorial brief */}
          <div className="space-y-8 lg:col-span-5">
            <div className="space-y-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[#7F8B9C]">
                04 · Start a Project
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#F3F5F8] sm:text-4xl lg:text-[2.75rem]">
                Book a Commission
              </h2>
              <p className="max-w-[44ch] text-sm leading-[1.85] text-[#A1ABBB]">
                Submit your scope, rig type, timeline, and budget below. Submissions
                route directly to Discord as a structured brief.
              </p>
            </div>

            <div className="space-y-5 border-t border-[#1F2632] pt-8 text-xs text-[#A1ABBB]">
              <div className="flex items-start justify-between gap-4">
                <span className="text-[#7F8B9C]">Status</span>
                <span className="text-right text-[#F3F5F8]">
                  {availability === 'open'
                    ? 'Open for Animation & Dev'
                    : 'Closed / Waitlist Only'}
                </span>
              </div>
              <div className="flex items-start justify-between gap-4">
                <span className="text-[#7F8B9C]">Discord</span>
                <span className="text-right text-[#60A5FA]">{DISCORD_HANDLE}</span>
              </div>
              <div className="flex items-start justify-between gap-4">
                <span className="text-[#7F8B9C]">Scope</span>
                <span className="text-right text-[#F3F5F8]">
                  R6/R15 Animation &amp; Technical Dev
                </span>
              </div>
              <div className="flex items-start justify-between gap-4">
                <span className="text-[#7F8B9C]">VFX Status</span>
                <span className="text-right text-[#7F8B9C]">No longer offered</span>
              </div>
            </div>

            {!isValidDiscordWebhookUrl(webhookUrl) && (
              <div className="rounded-sm border border-[#2C3545] bg-[#12161D] p-5 text-[11px] leading-relaxed text-[#A1ABBB]">
                <p className="font-medium text-[#F3F5F8]">Setup Note</p>
                <p className="mt-1.5 text-[#7F8B9C]">
                  No Discord Webhook URL is configured yet. Submissions are still
                  logged in{' '}
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="underline decoration-[#2C3545] underline-offset-4 transition-colors hover:text-[#60A5FA]"
                  >
                    Admin Settings
                  </button>{' '}
                  so nothing is lost.
                </p>
              </div>
            )}
          </div>

          {/* Right form surface */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-6 rounded-sm border border-[#1F2632] bg-[#12161D] p-7 sm:p-10"
            >
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {/* Discord Username */}
                <div className="space-y-2">
                  <label
                    htmlFor="discordUsername"
                    className="block text-[11px] uppercase tracking-wider text-[#A1ABBB]"
                  >
                    Discord Username <span className="text-[#60A5FA]">*</span>
                  </label>
                  <input
                    id="discordUsername"
                    type="text"
                    required
                    value={discordUsername}
                    onChange={(e) => {
                      setDiscordUsername(e.target.value);
                      if (errors.discordUsername) {
                        setErrors((prev) => ({ ...prev, discordUsername: undefined }));
                      }
                    }}
                    placeholder="e.g. studio.producer"
                    className="w-full rounded-sm border border-[#1F2632] bg-[#090B0E] px-4 py-3 text-xs text-[#F3F5F8] placeholder-[#7F8B9C]/60 transition-colors focus:border-[#3B82F6] focus:outline-none"
                  />
                  {errors.discordUsername && (
                    <p className="text-[11px] text-[#F3F5F8]">{errors.discordUsername}</p>
                  )}
                </div>

                {/* Roblox Profile / Game Link */}
                <div className="space-y-2">
                  <label
                    htmlFor="robloxLink"
                    className="block text-[11px] uppercase tracking-wider text-[#A1ABBB]"
                  >
                    Roblox Profile / Game Link
                  </label>
                  <input
                    id="robloxLink"
                    type="url"
                    value={robloxLink}
                    onChange={(e) => setRobloxLink(e.target.value)}
                    placeholder="https://www.roblox.com/games/..."
                    className="w-full rounded-sm border border-[#1F2632] bg-[#090B0E] px-4 py-3 text-xs text-[#F3F5F8] placeholder-[#7F8B9C]/60 transition-colors focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>
              </div>

              {/* Project Type */}
              <div className="space-y-2">
                <label
                  htmlFor="projectType"
                  className="block text-[11px] uppercase tracking-wider text-[#A1ABBB]"
                >
                  Project Type
                </label>
                <select
                  id="projectType"
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  className="w-full rounded-sm border border-[#1F2632] bg-[#090B0E] px-4 py-3 text-xs text-[#F3F5F8] transition-colors focus:border-[#3B82F6] focus:outline-none"
                >
                  {COMMISSION_PROJECT_TYPES.map((type) => (
                    <option key={type} value={type} className="bg-[#090B0E] text-[#F3F5F8]">
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {/* Budget */}
                <div className="space-y-2">
                  <label
                    htmlFor="budget"
                    className="block text-[11px] uppercase tracking-wider text-[#A1ABBB]"
                  >
                    Budget / Offered Rate
                  </label>
                  <input
                    id="budget"
                    type="text"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="e.g. 25,000 Robux or 4%"
                    className="w-full rounded-sm border border-[#1F2632] bg-[#090B0E] px-4 py-3 text-xs text-[#F3F5F8] placeholder-[#7F8B9C]/60 transition-colors focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>

                {/* Deadline */}
                <div className="space-y-2">
                  <label
                    htmlFor="deadline"
                    className="block text-[11px] uppercase tracking-wider text-[#A1ABBB]"
                  >
                    Deadline / Timeline
                  </label>
                  <input
                    id="deadline"
                    type="text"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    placeholder="e.g. 1–2 weeks or ongoing"
                    className="w-full rounded-sm border border-[#1F2632] bg-[#090B0E] px-4 py-3 text-xs text-[#F3F5F8] placeholder-[#7F8B9C]/60 transition-colors focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>
              </div>

              {/* Project Details */}
              <div className="space-y-2">
                <label
                  htmlFor="details"
                  className="block text-[11px] uppercase tracking-wider text-[#A1ABBB]"
                >
                  Project Details &amp; References <span className="text-[#60A5FA]">*</span>
                </label>
                <textarea
                  id="details"
                  required
                  rows={5}
                  value={details}
                  onChange={(e) => {
                    setDetails(e.target.value);
                    if (errors.details) {
                      setErrors((prev) => ({ ...prev, details: undefined }));
                    }
                  }}
                  placeholder="Describe rig type (R6/R15), number of animations or dev scope, style references, and key deliverables..."
                  className="w-full resize-y rounded-sm border border-[#1F2632] bg-[#090B0E] px-4 py-3 text-xs leading-relaxed text-[#F3F5F8] placeholder-[#7F8B9C]/60 transition-colors focus:border-[#3B82F6] focus:outline-none"
                />
                {errors.details && (
                  <p className="text-[11px] text-[#F3F5F8]">{errors.details}</p>
                )}
              </div>

              {/* Status Banner */}
              {statusMessage && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`flex items-start gap-3 rounded-sm border p-4 text-xs leading-relaxed ${
                    statusMessage.kind === 'success'
                      ? 'border-[#3B82F6] bg-[#171C25] text-[#F3F5F8]'
                      : 'border-[#2C3545] bg-[#171C25] text-[#A1ABBB]'
                  }`}
                >
                  {statusMessage.kind === 'success' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#A1ABBB]" />
                  )}
                  <div className="space-y-1">
                    <p className="font-semibold text-[#F3F5F8]">{statusMessage.title}</p>
                    <p className="text-[#A1ABBB]">{statusMessage.body}</p>
                  </div>
                </div>
              )}

              {/* Submit */}
              <div className="flex flex-col justify-between gap-4 pt-2 sm:flex-row sm:items-center">
                <p className="text-[11px] text-[#7F8B9C]">
                  Sent as a rich Discord Embed JSON payload.
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2.5 rounded-sm bg-[#2563EB] px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending Brief...
                    </>
                  ) : (
                    <>
                      Send Commission Request
                      <Send className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
