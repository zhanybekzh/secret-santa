import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const from = process.env.EMAIL_FROM ?? "Secret Santa <onboarding@resend.dev>";

const BRAND_GREEN = "#2F6B46";
const BRAND_GREEN_LIGHT = "#E7F0EA";
const BG = "#F6F5F2";
const INK = "#1F2320";
const MUTED = "#6B6F6B";
const BORDER = "#E3E1DA";

async function send(to: string, subject: string, html: string) {
  if (!resend) {
    // No RESEND_API_KEY configured yet — fall back to logging so local dev still works.
    console.log(`\n--- EMAIL (RESEND_API_KEY not set) ---\nTo: ${to}\nSubject: ${subject}\n${html.replace(/<[^>]+>/g, " ")}\n---------------------------------------\n`);
    return;
  }
  const { error } = await resend.emails.send({ from, to, subject, html });
  if (error) {
    console.error("Resend error:", error);
    throw new Error("Не удалось отправить письмо");
  }
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** Shared outer shell: cream background, white card, green accent — matches the app's UI. */
function layout(preheader: string, bodyHtml: string) {
  return `
<!doctype html>
<html>
  <body style="margin:0;padding:0;background:${BG};font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
    <span style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</span>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BG};padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;">
            <tr>
              <td style="padding-bottom:20px;text-align:center;">
                <span style="display:inline-block;padding:6px 14px;border-radius:999px;background:${BRAND_GREEN_LIGHT};color:${BRAND_GREEN};font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;">
                  Тайный Санта
                </span>
              </td>
            </tr>
            <tr>
              <td style="background:#ffffff;border:1px solid ${BORDER};border-radius:20px;padding:36px 32px;">
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding-top:20px;text-align:center;color:${MUTED};font-size:12px;">
                Отправлено автоматически — отвечать на это письмо не нужно.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function detailsTable(rows: Array<[string, string]>) {
  if (!rows.length) return "";
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;border-top:1px solid ${BORDER};">
      ${rows
        .map(
          ([label, value]) => `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid ${BORDER};vertical-align:top;">
            <div style="font-size:11px;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:${MUTED};">${escapeHtml(label)}</div>
            <div style="margin-top:2px;font-size:15px;font-weight:600;color:${INK};">${escapeHtml(value)}</div>
          </td>
        </tr>`
        )
        .join("")}
    </table>`;
}

export async function sendOtpEmail(
  to: string,
  code: string,
  context: "host" | "participant",
  invite?: { roomName: string; hostName: string | null; location: string | null; meetingTime: string | null } | null
) {
  const subject = context === "host" ? "Ваш код подтверждения" : `Приглашение в «${invite?.roomName ?? "обмен подарками"}»`;

  const intro =
    context === "host"
      ? `<p style="margin:0;font-size:15px;color:${INK};">Вот код для входа в аккаунт хоста:</p>`
      : `<p style="margin:0;font-size:15px;color:${INK};">
          ${invite?.hostName ? `<strong>${escapeHtml(invite.hostName)}</strong> приглашает вас в обмен подарками` : "Вас пригласили в обмен подарками"}
          ${invite?.roomName ? ` «<strong>${escapeHtml(invite.roomName)}</strong>»` : ""}.
          Вот код, чтобы подтвердить участие:
        </p>`;

  const details = detailsTable(
    [
      invite?.location ? (["Место встречи", invite.location] as [string, string]) : null,
      invite?.meetingTime ? (["Время встречи", invite.meetingTime] as [string, string]) : null,
    ].filter(Boolean) as Array<[string, string]>
  );

  const body = `
    ${intro}
    <div style="margin:24px 0;text-align:center;">
      <span style="display:inline-block;padding:14px 28px;border-radius:14px;background:${BG};font-size:32px;font-weight:800;letter-spacing:6px;color:${INK};">${escapeHtml(code)}</span>
    </div>
    <p style="margin:0;font-size:13px;color:${MUTED};">Код действует 10 минут. Если вы не запрашивали его, просто проигнорируйте это письмо.</p>
    ${details}`;

  await send(to, subject, layout(`Код подтверждения: ${code}`, body));
}

export async function sendRevealEmail(params: {
  to: string;
  participantName: string;
  recipientName: string;
  roomName: string;
  hostName?: string | null;
  budget: string | null;
  location?: string | null;
  meetingTime?: string | null;
  hobbies: string[];
  wishlist: string[];
  aiGiftSuggestions?: string[] | null;
  revealUrl: string;
}) {
  const subject = `Жеребьёвка «${params.roomName}» готова`;

  const hobbiesHtml = params.hobbies.length
    ? `<div style="margin-top:8px;">${params.hobbies
        .map(
          (h) =>
            `<span style="display:inline-block;margin:0 6px 6px 0;padding:4px 10px;border-radius:8px;background:${BG};color:${BRAND_GREEN};font-size:13px;font-weight:600;">${escapeHtml(h)}</span>`
        )
        .join("")}</div>`
    : "";

  const wishlistHtml = params.wishlist.length
    ? `<ul style="margin:8px 0 0;padding-left:18px;color:${INK};font-size:14px;line-height:1.6;">${params.wishlist
        .map((w) => `<li>${escapeHtml(w)}</li>`)
        .join("")}</ul>`
    : `<p style="margin:8px 0 0;color:${MUTED};font-size:14px;">Пожеланий пока нет.</p>`;

  const aiIdeasHtml =
    params.aiGiftSuggestions && params.aiGiftSuggestions.length > 0
      ? `<ol style="margin:8px 0 0;padding-left:18px;color:${INK};font-size:14px;line-height:1.7;">${params.aiGiftSuggestions
          .map((idea) => `<li>${escapeHtml(idea)}</li>`)
          .join("")}</ol>`
      : "";

  const details = detailsTable(
    [
      params.hostName ? (["Организатор", params.hostName] as [string, string]) : null,
      params.budget ? (["Бюджет подарка", params.budget] as [string, string]) : null,
      params.location ? (["Место встречи", params.location] as [string, string]) : null,
      params.meetingTime ? (["Время встречи", params.meetingTime] as [string, string]) : null,
    ].filter(Boolean) as Array<[string, string]>
  );

  const body = `
    <p style="margin:0;font-size:13px;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:${BRAND_GREEN};">Жеребьёвка готова</p>
    <p style="margin:10px 0 0;font-size:15px;color:${INK};">Привет, ${escapeHtml(params.participantName)}! Ты даришь подарок:</p>
    <p style="margin:4px 0 0;font-size:26px;font-weight:800;color:${INK};">${escapeHtml(params.recipientName)}</p>
    ${hobbiesHtml}

    <div style="margin-top:20px;">
      <div style="font-size:11px;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:${MUTED};">Пожелания от ${escapeHtml(params.recipientName)}</div>
      ${wishlistHtml}
    </div>

    ${
      aiIdeasHtml
        ? `<div style="margin-top:16px;padding:14px;border-radius:12px;background:${BG};">
            <div style="font-size:11px;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:${BRAND_GREEN};">Топ-10 идей от ИИ</div>
            ${aiIdeasHtml}
          </div>`
        : ""
    }

    ${details}

    <div style="margin-top:28px;text-align:center;">
      <a href="${params.revealUrl}" style="display:inline-block;padding:14px 28px;border-radius:12px;background:${BRAND_GREEN};color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;">Открыть письмо →</a>
    </div>`;

  await send(params.to, subject, layout(`Ты даришь подарок: ${params.recipientName}`, body));
}
