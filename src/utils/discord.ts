export interface CommissionPayload {
  discordUsername: string;
  robloxLink: string;
  projectType: string;
  budget: string;
  deadline: string;
  details: string;
}

const EMBED_COLOR_ELECTRIC_BLUE = 0x2563eb;

export function isValidDiscordWebhookUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    const validHost =
      parsed.hostname === 'discord.com' ||
      parsed.hostname === 'discordapp.com' ||
      parsed.hostname === 'canary.discord.com' ||
      parsed.hostname === 'ptb.discord.com';
    return parsed.protocol === 'https:' && validHost && parsed.pathname.startsWith('/api/webhooks/');
  } catch {
    return false;
  }
}

export function buildCommissionEmbed(payload: CommissionPayload) {
  return {
    username: 'Akshat Portfolio · Commissions',
    embeds: [
      {
        title: 'New Commission Inquiry',
        description: payload.details.trim() || 'No additional project details provided.',
        color: EMBED_COLOR_ELECTRIC_BLUE,
        fields: [
          {
            name: 'Discord Username',
            value: payload.discordUsername.trim(),
            inline: true,
          },
          {
            name: 'Project Type',
            value: payload.projectType,
            inline: true,
          },
          {
            name: 'Budget / Offered Rate',
            value: payload.budget.trim() || 'Not specified',
            inline: true,
          },
          {
            name: 'Deadline / Timeline',
            value: payload.deadline.trim() || 'Flexible',
            inline: true,
          },
          {
            name: 'Roblox Profile / Game Link',
            value: payload.robloxLink.trim() || 'Not provided',
            inline: false,
          },
        ],
        footer: {
          text: 'Akshat · Roblox Animator & Technical Developer (dev.akshat)',
        },
        timestamp: new Date().toISOString(),
      },
    ],
  };
}

export function buildTestEmbed() {
  return {
    username: 'Akshat Portfolio · System Check',
    embeds: [
      {
        title: 'Webhook Connected Successfully',
        description:
          'This test embed confirms your portfolio Commission Form can deliver inquiries directly to this Discord channel.',
        color: EMBED_COLOR_ELECTRIC_BLUE,
        fields: [
          {
            name: 'Status',
            value: 'Ready to receive commission submissions',
            inline: true,
          },
          {
            name: 'Focus',
            value: 'Animation & Technical Dev',
            inline: true,
          },
        ],
        footer: {
          text: 'Sent from /admin · dev.akshat portfolio',
        },
        timestamp: new Date().toISOString(),
      },
    ],
  };
}

async function postToWebhook(webhookUrl: string, body: unknown): Promise<{ ok: boolean; error?: string }> {
  if (!isValidDiscordWebhookUrl(webhookUrl)) {
    return {
      ok: false,
      error: 'Invalid or missing Discord Webhook URL. Expected https://discord.com/api/webhooks/...',
    };
  }

  try {
    const response = await fetch(webhookUrl.trim(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      let detail = `Discord returned HTTP ${response.status}.`;
      try {
        const text = await response.text();
        if (text) detail += ` ${text.slice(0, 140)}`;
      } catch {
        // Ignore body parse failure
      }
      return { ok: false, error: detail };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? `Network error sending webhook: ${err.message}`
          : 'Network error sending webhook.',
    };
  }
}

export function sendCommissionWebhook(webhookUrl: string, payload: CommissionPayload) {
  return postToWebhook(webhookUrl, buildCommissionEmbed(payload));
}

export function sendTestWebhook(webhookUrl: string) {
  return postToWebhook(webhookUrl, buildTestEmbed());
}
