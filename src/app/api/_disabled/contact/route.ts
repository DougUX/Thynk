import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, company, services, message } = body;

    // Validate required fields
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Name, email and message are required.' },
        { status: 400 }
      );
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,   // your Gmail address
        pass: process.env.GMAIL_PASS,   // Gmail App Password
      },
    });

    await transporter.sendMail({
      from: `"THYNK Contact" <${process.env.GMAIL_USER}>`,
      to: 'hi2doug@gmail.com',
      replyTo: email,
      subject: `New enquiry from ${name}${company ? ` — ${company}` : ''}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;color:#111;">
          <h2 style="margin-bottom:4px">New project enquiry</h2>
          <p style="color:#888;font-size:13px;margin-top:0">via THYNK website</p>
          <hr style="border:none;border-top:1px solid #eee;margin:20px 0" />

          <table style="width:100%;font-size:14px;border-collapse:collapse;">
            <tr>
              <td style="padding:8px 0;color:#888;width:120px">Name</td>
              <td style="padding:8px 0;font-weight:600">${name}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#888">Email</td>
              <td style="padding:8px 0"><a href="mailto:${email}" style="color:#0070f3">${email}</a></td>
            </tr>
            ${company ? `
            <tr>
              <td style="padding:8px 0;color:#888">Company</td>
              <td style="padding:8px 0">${company}</td>
            </tr>` : ''}
            ${services && services.length ? `
            <tr>
              <td style="padding:8px 0;color:#888;vertical-align:top">Interested in</td>
              <td style="padding:8px 0">${services.join(', ')}</td>
            </tr>` : ''}
          </table>

          <hr style="border:none;border-top:1px solid #eee;margin:20px 0" />

          <p style="font-size:14px;color:#888;margin-bottom:6px">Message</p>
          <p style="font-size:15px;line-height:1.6;white-space:pre-wrap">${message}</p>

          <hr style="border:none;border-top:1px solid #eee;margin:28px 0" />
          <p style="font-size:12px;color:#bbb">Sent from thynk.studio — hit Reply to respond directly to ${name}.</p>
        </div>
      `,
    });

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error('[contact route]', err);
    return NextResponse.json(
      { error: 'Failed to send email. Please try again.' },
      { status: 500 }
    );
  }
}
