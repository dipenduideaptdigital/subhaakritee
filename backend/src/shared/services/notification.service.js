import { logger } from "../../config/logger.js";
import { sendEmail } from "./email.service.js";

const escapeHtml = (value) => {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

export const queueAdminNotificationEmail = async (
  submissionData,
  targetedInboxDistributionList = [],
  formName = "Contact Form"
) => {
  const recipients = [
    ...new Set(
      (Array.isArray(targetedInboxDistributionList)
        ? targetedInboxDistributionList
        : []
      )
        .filter(email => typeof email === "string")
        .map(email => email.trim().toLowerCase())
        .filter(email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    )
  ];

  // Skip notification if no recipients are configured
  if (recipients.length === 0) {
    logger.warn({
      message: "Lead notification skipped: No recipients configured",
      submissionId: submissionData.id,
      formId: submissionData.formId
    });

    return;
  }

  // Keep email dispatch separate from the submission response
  setImmediate(async () => {
    try {
      const subject = "New Enquiry - Subhaakritee";

      const submittedAt = new Date(
        submissionData.createdAt || Date.now()
      ).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata"
      });

      const dynamicFields = submissionData.schemaSnapshot?.fields || [];
      const dynamicRows = dynamicFields.map(field => `
        <tr>
          <td style="padding:12px;border-bottom:1px solid #eeeeee;color:#71717a;">${escapeHtml(field.label)}</td>
          <td style="padding:12px;border-bottom:1px solid #eeeeee;white-space:pre-wrap;">${escapeHtml(submissionData.payload?.[field.key] || "Not provided")}</td>
        </tr>
      `).join("");
      const html = `
        <!DOCTYPE html>
        <html>
          <body style="margin:0;padding:24px;background:#f4f4f5;font-family:Arial,sans-serif;color:#18181b;">

            <div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #e4e4e7;border-radius:12px;overflow:hidden;">

              <div style="background:#18181b;padding:24px;color:#ffffff;border-bottom:4px solid #ffc300;">
                <h2 style="margin:0;font-size:24px;">
                  subhAAkritee
                </h2>

                <p style="margin:6px 0 0;font-size:13px;color:#d4d4d8;">
                  Interior Architecture
                </p>
              </div>

              <div style="padding:28px;">

                <h2 style="margin:0 0 12px;font-size:22px;">
                  New Enquiry
                </h2>

                <p style="color:#71717a;font-size:14px;line-height:1.6;">
                  A new enquiry has been submitted through
                  ${escapeHtml(formName)}.
                </p>

                <table style="width:100%;border-collapse:collapse;font-size:14px;">

                  <tr>
                    <td style="padding:12px;border-bottom:1px solid #eeeeee;color:#71717a;">
                      Name
                    </td>
                    <td style="padding:12px;border-bottom:1px solid #eeeeee;">
                      ${escapeHtml(submissionData.name)}
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:12px;border-bottom:1px solid #eeeeee;color:#71717a;">
                      Email
                    </td>
                    <td style="padding:12px;border-bottom:1px solid #eeeeee;">
                      ${escapeHtml(submissionData.email)}
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:12px;border-bottom:1px solid #eeeeee;color:#71717a;">
                      Phone
                    </td>
                    <td style="padding:12px;border-bottom:1px solid #eeeeee;">
                      ${escapeHtml(submissionData.phone || "Not provided")}
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:12px;border-bottom:1px solid #eeeeee;color:#71717a;">
                      Subject
                    </td>
                    <td style="padding:12px;border-bottom:1px solid #eeeeee;">
                      ${escapeHtml(submissionData.subject || "General enquiry")}
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:12px;border-bottom:1px solid #eeeeee;color:#71717a;">
                      Source
                    </td>
                    <td style="padding:12px;border-bottom:1px solid #eeeeee;">
                      ${escapeHtml(submissionData.sourcePage || "Website")}
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:12px;color:#71717a;">
                      Submitted at
                    </td>
                    <td style="padding:12px;">
                      ${escapeHtml(submittedAt)} IST
                    </td>
                  </tr>

                </table>

                ${dynamicRows ? `
                  <h3 style="font-size:15px;margin:24px 0 12px;">Submitted fields</h3>
                  <table style="width:100%;border-collapse:collapse;font-size:14px;">${dynamicRows}</table>
                ` : ""}
                <div style="margin-top:24px;">

                  <h3 style="font-size:15px;margin:0 0 12px;">
                    Message
                  </h3>

                  <div style="padding:18px;background:#f8f8f8;border:1px solid #e4e4e7;border-radius:8px;font-size:14px;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere;">${escapeHtml(submissionData.message)}</div>

                </div>

                <p style="margin:24px 0 0;font-size:13px;color:#71717a;">
                  This enquiry is available in the admin panel
                  under Contacts → Inbox.
                </p>

              </div>

              <div style="padding:16px;background:#fafafa;border-top:1px solid #eeeeee;text-align:center;font-size:12px;color:#71717a;">
                Subhaakritee Interior Architecture
              </div>

            </div>

          </body>
        </html>
      `;

      const text = [
        "New Enquiry - Subhaakritee",
        "",
        `Form: ${formName}`,
        `Name: ${submissionData.name}`,
        `Email: ${submissionData.email}`,
        `Phone: ${submissionData.phone || "Not provided"}`,
        `Subject: ${submissionData.subject || "General enquiry"}`,
        `Source: ${submissionData.sourcePage || "Website"}`,
        `Submitted at: ${submittedAt} IST`,
        "",
        "Message:",
        submissionData.message || "",
        ...dynamicFields.map(field => `${field.label}: ${submissionData.payload?.[field.key] || "Not provided"}`),
        "",
        "View this enquiry in Contacts > Inbox."
      ].join("\n");

      // Send separately so recipients cannot see each other's addresses
      for (const recipient of recipients) {
        try {
          await sendEmail({
            to: recipient,
            subject,
            html,
            text
          });

          logger.info({
            message: "Lead notification accepted by SMTP",
            submissionId: submissionData.id,
            recipient
          });

        } catch (error) {
          logger.error({
            message: "Lead notification email failed",
            submissionId: submissionData.id,
            recipient,
            error: error.message,
            code: error.code,
            response: error.response
          });
        }
      }

    } catch (error) {
      logger.error({
        message: "Lead notification processing failed",
        submissionId: submissionData.id,
        error: error.message
      });
    }
  });
};