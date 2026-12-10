import fs from 'node:fs';
import path from 'node:path';
import nodemailer from 'nodemailer';

const SMTP_HOST = process.env.SMTP_HOST || 'smtppro.zoho.in';
const SMTP_PORT = parseInt(process.env.SMTP_PORT || '465', 10);
const SMTP_SECURE = process.env.SMTP_SECURE === 'true' || SMTP_PORT === 465;
const SMTP_USER = process.env.SMTP_USER || 'project@blueprintbuildcon.homes';
const SMTP_PASS = process.env.SMTP_PASS || 'qn0UrqXk3YZs';
const FROM_NAME = (process.env.SMTP_FROM_NAME || 'BluePrint Build-Con').trim();
const FROM_EMAIL = (process.env.SMTP_FROM_EMAIL || SMTP_USER).trim();
const RECEIVER_EMAIL = (process.env.ENQUIRY_RECEIVER_EMAIL || 'project@blueprintbuildcon.homes').trim();
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blueprintbuildcon.homes').replace(/\/$/, '');

const LOGO_CID = 'blueprint-logo';

/**
 * Returns formatted recipients for incoming enquiries.
 * Reliably delivers to project@blueprintbuildcon.homes
 */
export function getEnquiryRecipients(): string {
  const recipients = new Set<string>();
  const rawList = process.env.ENQUIRY_RECEIVER_EMAIL || 'project@blueprintbuildcon.homes';

  rawList.split(',').forEach((email) => {
    const trimmed = email.trim();
    if (trimmed && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      recipients.add(trimmed);
    }
  });

  if (recipients.size === 0) {
    recipients.add('project@blueprintbuildcon.homes');
  }

  return Array.from(recipients).join(', ');
}

/**
 * Creates and returns the configured Nodemailer Zoho transporter
 */
export function getMailTransporter() {
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_SECURE,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: true,
    },
  });
}

function getLogoAttachment() {
  const candidates = [
    path.join(process.cwd(), 'public', 'android-chrome-192x192.png'),
    path.join(process.cwd(), 'app', 'icon.png'),
  ];

  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      return {
        filename: 'blueprint-buildcon-logo.png',
        path: filePath,
        cid: LOGO_CID,
      };
    }
  }
  return null;
}

function escapeHtml(value?: string | null): string {
  if (!value) return '';
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sectionHeader(title: string, topMargin = '6px'): string {
  return `<div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:1.5px;color:#0052FF;margin-top:${topMargin};margin-bottom:12px;padding-bottom:6px;border-bottom:2px solid #edf2f7;">${title}</div>`;
}

function dataRow(label: string, valueHtml: string): string {
  return `<tr><td style="padding:9px 4px;font-size:13px;font-weight:600;color:#64748b;width:44%;border-bottom:1px solid #f1f5f9;vertical-align:top;">${label}</td><td style="padding:9px 4px;font-size:13px;font-weight:700;color:#0f172a;border-bottom:1px solid #f1f5f9;vertical-align:top;">${valueHtml}</td></tr>`;
}

function actionButtons(waHref: string, waText: string, telHref: string, telText: string): string {
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;text-align:center;"><tr><td align="center" style="padding:0;"><a href="${waHref}" target="_blank" style="display:inline-block;padding:12px 22px;background-color:#00c853;color:#ffffff;font-size:12px;font-weight:800;text-decoration:none;border-radius:8px;margin:4px 6px;">${waText}</a><a href="${telHref}" style="display:inline-block;padding:12px 22px;background-color:#061338;color:#ffffff;font-size:12px;font-weight:800;text-decoration:none;border-radius:8px;margin:4px 6px;">${telText}</a></td></tr></table>`;
}

function emailWrapper(title: string, badge: string, contentHtml: string, useCidLogo: boolean): string {
  const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  const logoSrc = useCidLogo ? `cid:${LOGO_CID}` : `${SITE_URL}/android-chrome-192x192.png`;

  return [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
    `<title>${escapeHtml(title)}</title>`,
    '</head>',
    '<body style="margin:0;padding:24px 10px;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;-webkit-font-smoothing:antialiased;">',
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f1f5f9;width:100%;">',
    '<tr><td align="center" style="padding:0;">',
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:580px;margin:0 auto;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 10px 25px rgba(10,18,39,0.08);border:1px solid #e2e8f0;">',
    '<tr>',
    '<td style="background:linear-gradient(135deg,#061338 0%,#0052FF 100%);padding:26px 28px 24px 28px;text-align:left;">',
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">',
    '<tr>',
    '<td width="60" valign="middle" style="padding-right:16px;">',
    `<div style="width:52px;height:52px;background-color:#ffffff;border-radius:12px;padding:6px;box-sizing:border-box;text-align:center;">`,
    `<img src="${logoSrc}" alt="BluePrint Build-Con Logo" width="40" height="40" style="display:block;width:40px;height:40px;object-fit:contain;border:0;" />`,
    '</div>',
    '</td>',
    '<td valign="middle">',
    `<span style="display:inline-block;padding:4px 12px;background-color:#ff5722;color:#ffffff;font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:1.2px;border-radius:14px;margin-bottom:8px;">${escapeHtml(badge)}</span>`,
    '<h1 style="margin:0;font-size:22px;font-weight:800;color:#ffffff;letter-spacing:-0.4px;line-height:1.2;">BluePrint Build-Con</h1>',
    `<p style="margin:4px 0 0;font-size:13px;color:#dbeafe;font-weight:500;">${escapeHtml(title)}</p>`,
    '</td>',
    '</tr>',
    '</table>',
    '</td>',
    '</tr>',
    '<tr>',
    '<td style="padding:26px 28px 30px 28px;background-color:#ffffff;">',
    contentHtml,
    '</td>',
    '</tr>',
    '<tr>',
    '<td style="background-color:#f8fafc;padding:18px 24px;text-align:center;border-top:1px solid #eef2f6;">',
    '<p style="margin:0;font-size:11px;color:#64748b;line-height:1.5;">This email was sent automatically from <strong>BluePrint Build-Con</strong> Web Portal.</p>',
    `<p style="margin:4px 0 0;font-size:11px;color:#94a3b8;">Official Desk: <strong style="color:#0052FF;">${escapeHtml(RECEIVER_EMAIL)}</strong> | Timestamp: ${timestamp} IST</p>`,
    '</td>',
    '</tr>',
    '</table>',
    '</td></tr>',
    '</table>',
    '</body>',
    '</html>',
  ].join('\n');
}

function buildFromAddress(): string {
  return `"${FROM_NAME}" <${FROM_EMAIL}>`;
}

/**
 * 1. Modal Consultation Popup Enquiry Email
 */
export async function sendConsultationEmail(data: {
  name: string;
  phone: string;
  secondaryPhone?: string;
  email?: string;
  projectType: string;
  location: string;
  pincode?: string;
  propertyStatus?: string;
  budget?: string;
  service?: string;
  message?: string;
  joinReferralProgram?: string;
  projectFinance?: string;
  projectCash?: string;
  profession?: string;
  otherProfession?: string;
  marketingConsent?: boolean;
}) {
  try {
    const transporter = getMailTransporter();
    const logoAttachment = getLogoAttachment();
    const attachments = logoAttachment ? [logoAttachment] : [];
    const cleanPhone = (data.phone || '').replace(/[^0-9]/g, '');
    const waNumber = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const professionValue =
      data.profession === 'Other' ? data.otherProfession || 'Other' : data.profession || 'Not specified';

    const clientRows = [
      dataRow('Client Name:', `<strong>${escapeHtml(data.name)}</strong>`),
      dataRow(
        'Contact Number:',
        `<a href="tel:${escapeHtml(data.phone)}" style="color:#0052FF;text-decoration:none;font-weight:700;">${escapeHtml(data.phone)}</a>`
      ),
      data.secondaryPhone
        ? dataRow(
            'Alternative Number:',
            `<a href="tel:${escapeHtml(data.secondaryPhone)}" style="color:#0052FF;text-decoration:none;font-weight:700;">${escapeHtml(data.secondaryPhone)}</a>`
          )
        : '',
      dataRow(
        'Email Address:',
        data.email
          ? `<a href="mailto:${escapeHtml(data.email)}" style="color:#0052FF;text-decoration:none;font-weight:600;">${escapeHtml(data.email)}</a>`
          : '<span style="color:#94a3b8;">Not provided</span>'
      ),
      dataRow('City / Location:', escapeHtml(data.location)),
      dataRow('Pincode:', escapeHtml(data.pincode) || 'Not specified'),
      dataRow('Profession:', escapeHtml(professionValue)),
    ]
      .filter(Boolean)
      .join('');

    const projectRows = [
      dataRow('Project / Building Type:', `<strong>${escapeHtml(data.projectType) || 'Not specified'}</strong>`),
      dataRow('Plot / Property Status:', escapeHtml(data.propertyStatus) || 'Not specified'),
      dataRow('Estimated Budget:', `<strong>${escapeHtml(data.budget) || 'Not specified'}</strong>`),
      dataRow('Service Interested In:', `<strong>${escapeHtml(data.service) || 'Not specified'}</strong>`),
      dataRow('Referral Program Partner:', escapeHtml(data.joinReferralProgram) || 'No'),
      dataRow('Project Finance / Loan:', escapeHtml(data.projectFinance) || 'No'),
      dataRow('Interested in Project Cash:', escapeHtml(data.projectCash) || 'No'),
      dataRow('Marketing Updates Consent:', data.marketingConsent ? 'Yes' : 'No'),
    ].join('');

    const notesBlock = data.message
      ? `${sectionHeader('CLIENT REQUIREMENTS / NOTES', '14px')}<div style="background-color:#f8fafc;border-left:4px solid #0052FF;border-radius:6px;padding:12px 16px;font-size:13px;line-height:1.6;color:#334155;margin-bottom:24px;">${escapeHtml(data.message).replace(/\n/g, '<br/>')}</div>`
      : '';

    const content = [
      sectionHeader('CLIENT INFORMATION'),
      `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;margin-bottom:22px;">${clientRows}</table>`,
      sectionHeader('PROJECT &amp; REQUIREMENT DETAILS', '14px'),
      `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;margin-bottom:22px;">${projectRows}</table>`,
      notesBlock,
      actionButtons(
        `https://wa.me/${waNumber}?text=Hello%20${encodeURIComponent(data.name)}%2C%20thank%20you%20for%20contacting%20BluePrint%20Build-Con%20regarding%20your%20${encodeURIComponent(data.projectType || 'construction')}%20project.`,
        'Chat on WhatsApp',
        `tel:${escapeHtml(data.phone)}`,
        'Call Client'
      ),
    ].join('');

    const html = emailWrapper(
      'New Modal Consultation Enquiry',
      'MODAL CONSULTATION LEAD',
      content,
      Boolean(logoAttachment)
    );

    const leadMailPromise = transporter.sendMail({
      from: buildFromAddress(),
      to: getEnquiryRecipients(),
      replyTo: data.email || undefined,
      subject: `🏗️ New Construction Enquiry: ${data.name} (${data.projectType || 'Consultation'}) - ${data.location}`,
      html,
      attachments,
    });

    // Also send an instant confirmation email to the client if they provided their email
    if (data.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      try {
        const summaryRows = [
          dataRow('Project Type:', escapeHtml(data.projectType) || 'Not specified'),
          dataRow('Location:', escapeHtml(data.location)),
          dataRow('Estimated Budget:', escapeHtml(data.budget) || 'Not specified'),
          dataRow('Service Requested:', escapeHtml(data.service) || 'Not specified'),
        ].join('');

        const clientContent = [
          `<p style="font-size:15px;color:#0f172a;line-height:1.6;margin-top:0;">Dear <strong>${escapeHtml(data.name)}</strong>,</p>`,
          `<p style="font-size:14px;color:#334155;line-height:1.6;">Thank you for reaching out to <strong>BluePrint Build-Con</strong>. We have successfully received your construction enquiry for <strong>${escapeHtml(data.projectType) || 'Construction'}</strong> in <strong>${escapeHtml(data.location)}</strong>.</p>`,
          `<p style="font-size:14px;color:#334155;line-height:1.6;">One of our senior civil engineers and project architects will review your requirements and connect with you at <strong>${escapeHtml(data.phone)}</strong> shortly.</p>`,
          sectionHeader('SUBMITTED DETAILS SUMMARY', '18px'),
          `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;margin-bottom:20px;">${summaryRows}</table>`,
          `<p style="font-size:13px;color:#64748b;margin-top:20px;line-height:1.6;">For urgent queries, reach our project desk at <strong>+91 9028087659</strong> / <strong>+91 9028346900</strong> or reply directly to this email (<strong style="color:#0052FF;">${escapeHtml(RECEIVER_EMAIL)}</strong>).</p>`,
          actionButtons(
            'https://wa.me/919028087659',
            'WhatsApp Project Desk',
            'tel:+919028346900',
            'Call +91 9028346900'
          ),
        ].join('');

        const clientHtml = emailWrapper(
          'We Received Your Construction Enquiry',
          'ENQUIRY CONFIRMATION',
          clientContent,
          Boolean(logoAttachment)
        );

        await transporter.sendMail({
          from: buildFromAddress(),
          to: data.email,
          replyTo: RECEIVER_EMAIL,
          subject: `✅ Enquiry Received - BluePrint Build-Con (${data.projectType || 'Construction'})`,
          html: clientHtml,
          attachments,
        });
      } catch (clientErr) {
        console.error('Failed sending client confirmation email:', clientErr);
      }
    }

    return await leadMailPromise;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Failed to send consultation email via Zoho SMTP:', message);
    return null;
  }
}

/**
 * 2. Contact Page Form Enquiry Email
 */
export async function sendContactEmail(data: {
  name: string;
  phone: string;
  email: string;
  city: string;
  projectType: string;
  message?: string;
}) {
  try {
    const transporter = getMailTransporter();
    const logoAttachment = getLogoAttachment();
    const attachments = logoAttachment ? [logoAttachment] : [];
    const cleanPhone = (data.phone || '').replace(/[^0-9]/g, '');
    const waNumber = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

    const contactRows = [
      dataRow('Client Name:', `<strong>${escapeHtml(data.name)}</strong>`),
      dataRow(
        'Contact Number:',
        `<a href="tel:${escapeHtml(data.phone)}" style="color:#0052FF;text-decoration:none;font-weight:700;">${escapeHtml(data.phone)}</a>`
      ),
      dataRow(
        'Email Address:',
        `<a href="mailto:${escapeHtml(data.email)}" style="color:#0052FF;text-decoration:none;font-weight:600;">${escapeHtml(data.email)}</a>`
      ),
      dataRow('City / Location:', escapeHtml(data.city)),
      dataRow('Project Type:', escapeHtml(data.projectType)),
    ].join('');

    const messageBlock = data.message
      ? `${sectionHeader('MESSAGE / QUERY', '14px')}<div style="background-color:#f8fafc;border-left:4px solid #0052FF;border-radius:6px;padding:12px 16px;font-size:13px;line-height:1.6;color:#334155;margin-bottom:24px;">${escapeHtml(data.message).replace(/\n/g, '<br/>')}</div>`
      : '';

    const content = [
      sectionHeader('CONTACT FORM DETAILS'),
      `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;margin-bottom:22px;">${contactRows}</table>`,
      messageBlock,
      actionButtons(
        `https://wa.me/${waNumber}?text=Hello%20${encodeURIComponent(data.name)}%2C%20thank%20you%20for%20reaching%20out%20to%20BluePrint%20Build-Con.`,
        'Chat on WhatsApp',
        `tel:${escapeHtml(data.phone)}`,
        'Call Client'
      ),
    ].join('');

    const html = emailWrapper(
      'New Contact Form Submission',
      'CONTACT ENQUIRY',
      content,
      Boolean(logoAttachment)
    );

    const leadMailPromise = transporter.sendMail({
      from: buildFromAddress(),
      to: getEnquiryRecipients(),
      replyTo: data.email,
      subject: `📩 Contact Form Lead: ${data.name} - ${data.projectType} (${data.city})`,
      html,
      attachments,
    });

    if (data.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      try {
        const clientContent = [
          `<p style="font-size:15px;color:#0f172a;line-height:1.6;margin-top:0;">Dear <strong>${escapeHtml(data.name)}</strong>,</p>`,
          `<p style="font-size:14px;color:#334155;line-height:1.6;">Thank you for reaching out to <strong>BluePrint Build-Con</strong>. We have received your inquiry regarding <strong>${escapeHtml(data.projectType)}</strong> in <strong>${escapeHtml(data.city)}</strong>.</p>`,
          `<p style="font-size:14px;color:#334155;line-height:1.6;">Our team is reviewing your message and will contact you directly at <strong>${escapeHtml(data.phone)}</strong>.</p>`,
          `<p style="font-size:13px;color:#64748b;margin-top:20px;line-height:1.6;">For immediate support, feel free to contact us at <strong>+91 9028087659</strong> / <strong>+91 9028346900</strong> or reply directly to this email.</p>`,
        ].join('');

        const clientHtml = emailWrapper(
          'Thank You for Contacting BluePrint Build-Con',
          'INQUIRY RECEIVED',
          clientContent,
          Boolean(logoAttachment)
        );

        await transporter.sendMail({
          from: buildFromAddress(),
          to: data.email,
          replyTo: RECEIVER_EMAIL,
          subject: `✅ We Have Received Your Inquiry - BluePrint Build-Con`,
          html: clientHtml,
          attachments,
        });
      } catch (clientErr) {
        console.error('Failed sending client contact confirmation email:', clientErr);
      }
    }

    return await leadMailPromise;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Failed to send contact email via Zoho SMTP:', message);
    return null;
  }
}

/**
 * 3. Service Detail Page Enquiry Email
 */
export async function sendServiceEnquiryEmail(data: {
  fullname: string;
  mobile: string;
  email: string;
  serviceInterestedIn: string;
  notes?: string;
}) {
  try {
    const transporter = getMailTransporter();
    const logoAttachment = getLogoAttachment();
    const attachments = logoAttachment ? [logoAttachment] : [];
    const cleanPhone = (data.mobile || '').replace(/[^0-9]/g, '');
    const waNumber = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

    const serviceRows = [
      dataRow('Full Name:', `<strong>${escapeHtml(data.fullname)}</strong>`),
      dataRow(
        'Mobile Number:',
        `<a href="tel:${escapeHtml(data.mobile)}" style="color:#0052FF;text-decoration:none;font-weight:700;">${escapeHtml(data.mobile)}</a>`
      ),
      dataRow(
        'Email Address:',
        `<a href="mailto:${escapeHtml(data.email)}" style="color:#0052FF;text-decoration:none;font-weight:600;">${escapeHtml(data.email)}</a>`
      ),
      dataRow('Service Interested In:', `<strong>${escapeHtml(data.serviceInterestedIn)}</strong>`),
    ].join('');

    const notesBlock = data.notes
      ? `${sectionHeader('ENQUIRY NOTES', '14px')}<div style="background-color:#f8fafc;border-left:4px solid #0052FF;border-radius:6px;padding:12px 16px;font-size:13px;line-height:1.6;color:#334155;margin-bottom:24px;">${escapeHtml(data.notes).replace(/\n/g, '<br/>')}</div>`
      : '';

    const content = [
      sectionHeader('SERVICE ENQUIRY DETAILS'),
      `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;margin-bottom:22px;">${serviceRows}</table>`,
      notesBlock,
      actionButtons(
        `https://wa.me/${waNumber}?text=Hello%20${encodeURIComponent(data.fullname)}%2C%20thank%20you%20for%20your%20interest%20in%20BluePrint%20Build-Con's%20${encodeURIComponent(data.serviceInterestedIn)}.`,
        'Chat on WhatsApp',
        `tel:${escapeHtml(data.mobile)}`,
        'Call Client'
      ),
    ].join('');

    const html = emailWrapper(
      'New Service Enquiry',
      'SERVICE ENQUIRY LEAD',
      content,
      Boolean(logoAttachment)
    );

    const leadMailPromise = transporter.sendMail({
      from: buildFromAddress(),
      to: getEnquiryRecipients(),
      replyTo: data.email,
      subject: `🛠️ Service Lead: ${data.fullname} - ${data.serviceInterestedIn}`,
      html,
      attachments,
    });

    if (data.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      try {
        const clientContent = [
          `<p style="font-size:15px;color:#0f172a;line-height:1.6;margin-top:0;">Dear <strong>${escapeHtml(data.fullname)}</strong>,</p>`,
          `<p style="font-size:14px;color:#334155;line-height:1.6;">Thank you for your interest in <strong>${escapeHtml(data.serviceInterestedIn)}</strong> with <strong>BluePrint Build-Con</strong>.</p>`,
          `<p style="font-size:14px;color:#334155;line-height:1.6;">Our engineering team will get in touch with you shortly at <strong>${escapeHtml(data.mobile)}</strong> to discuss your scope and provide tailored estimates.</p>`,
          `<p style="font-size:13px;color:#64748b;margin-top:20px;line-height:1.6;">For urgent queries, call us at <strong>+91 9028087659</strong> / <strong>+91 9028346900</strong> or reply directly to this email.</p>`,
        ].join('');

        const clientHtml = emailWrapper(
          'Service Enquiry Received',
          'ENQUIRY CONFIRMATION',
          clientContent,
          Boolean(logoAttachment)
        );

        await transporter.sendMail({
          from: buildFromAddress(),
          to: data.email,
          replyTo: RECEIVER_EMAIL,
          subject: `✅ BluePrint Build-Con: ${data.serviceInterestedIn} Enquiry Received`,
          html: clientHtml,
          attachments,
        });
      } catch (clientErr) {
        console.error('Failed sending client service confirmation email:', clientErr);
      }
    }

    return await leadMailPromise;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Failed to send service enquiry email via Zoho SMTP:', message);
    return null;
  }
}

/**
 * 4. Partner Referral Lead Email
 */
export async function sendReferralEmail(data: {
  referrerName: string;
  referrerPhone: string;
  referrerEmail?: string;
  referrerUpi?: string;
  referrerRelation?: string;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  clientCity: string;
  serviceRequired: string;
  propertyStatus?: string;
  estimatedArea?: string;
  projectBudget: string;
  timeline?: string;
  requirements: string;
}) {
  try {
    const transporter = getMailTransporter();
    const logoAttachment = getLogoAttachment();
    const attachments = logoAttachment ? [logoAttachment] : [];
    const cleanClientPhone = (data.clientPhone || '').replace(/[^0-9]/g, '');
    const clientWaNumber = cleanClientPhone.length === 10 ? `91${cleanClientPhone}` : cleanClientPhone;

    const referrerRows = [
      dataRow('Partner Name:', `<strong>${escapeHtml(data.referrerName)}</strong>`),
      dataRow(
        'Partner Phone:',
        `<a href="tel:${escapeHtml(data.referrerPhone)}" style="color:#0052FF;text-decoration:none;font-weight:700;">${escapeHtml(data.referrerPhone)}</a>`
      ),
      data.referrerEmail
        ? dataRow(
            'Partner Email:',
            `<a href="mailto:${escapeHtml(data.referrerEmail)}" style="color:#0052FF;text-decoration:none;">${escapeHtml(data.referrerEmail)}</a>`
          )
        : '',
      dataRow('Relationship:', escapeHtml(data.referrerRelation) || 'Not specified'),
      data.referrerUpi ? dataRow('Reward UPI ID:', `<code>${escapeHtml(data.referrerUpi)}</code>`) : '',
    ]
      .filter(Boolean)
      .join('');

    const clientRows = [
      dataRow('Client Name:', `<strong>${escapeHtml(data.clientName)}</strong>`),
      dataRow(
        'Client Phone:',
        `<a href="tel:${escapeHtml(data.clientPhone)}" style="color:#0052FF;text-decoration:none;font-weight:700;">${escapeHtml(data.clientPhone)}</a>`
      ),
      data.clientEmail
        ? dataRow(
            'Client Email:',
            `<a href="mailto:${escapeHtml(data.clientEmail)}" style="color:#0052FF;text-decoration:none;">${escapeHtml(data.clientEmail)}</a>`
          )
        : '',
      dataRow('City / Location:', escapeHtml(data.clientCity)),
      dataRow('Service Required:', `<strong>${escapeHtml(data.serviceRequired)}</strong>`),
      dataRow('Plot / Property Status:', escapeHtml(data.propertyStatus) || 'Not specified'),
      data.estimatedArea ? dataRow('Estimated Area:', escapeHtml(data.estimatedArea)) : '',
      dataRow('Project Budget:', escapeHtml(data.projectBudget)),
      dataRow('Timeline:', escapeHtml(data.timeline) || 'Immediate'),
    ]
      .filter(Boolean)
      .join('');

    const content = [
      sectionHeader('1. REFERRER INFORMATION (PARTNER)'),
      `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;margin-bottom:22px;">${referrerRows}</table>`,
      sectionHeader('2. REFERRED CLIENT &amp; CONSTRUCTION DETAILS', '14px'),
      `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;margin-bottom:22px;">${clientRows}</table>`,
      sectionHeader('PROJECT REQUIREMENTS', '14px'),
      `<div style="background-color:#f8fafc;border-left:4px solid #0052FF;border-radius:6px;padding:12px 16px;font-size:13px;line-height:1.6;color:#334155;margin-bottom:24px;">${escapeHtml(data.requirements).replace(/\n/g, '<br/>')}</div>`,
      actionButtons(
        `https://wa.me/${clientWaNumber}?text=Hello%20${encodeURIComponent(data.clientName)}%2C%20we%20received%20your%20construction%20project%20details%20at%20BluePrint%20Build-Con.`,
        'Chat with Client',
        `tel:${escapeHtml(data.clientPhone)}`,
        'Call Client'
      ),
    ].join('');

    const html = emailWrapper(
      'New Construction Referral Lead',
      'PARTNER REFERRAL LEAD',
      content,
      Boolean(logoAttachment)
    );

    return await transporter.sendMail({
      from: buildFromAddress(),
      to: getEnquiryRecipients(),
      replyTo: data.referrerEmail || data.clientEmail || undefined,
      subject: `🎁 New Project Referral: ${data.clientName} referred by ${data.referrerName} (${data.clientCity})`,
      html,
      attachments,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Failed to send referral email via Zoho SMTP:', message);
    return null;
  }
}
