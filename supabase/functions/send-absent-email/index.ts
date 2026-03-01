import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { absentStudents, quizCode, subject, section } = await req.json();

    if (!absentStudents || !Array.isArray(absentStudents) || absentStudents.length === 0) {
      return new Response(JSON.stringify({ error: "No absent students provided" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    const results: { student: string; status: string; message: string }[] = [];

    for (const student of absentStudents) {
      const parentEmail = student.parentEmail;
      const emailBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #1a3650; color: white; padding: 20px; border-radius: 12px 12px 0 0; text-align: center;">
            <h2 style="margin: 0;">⚠️ SmartClass Absence Alert</h2>
          </div>
          <div style="background: #f8f9fa; padding: 24px; border: 1px solid #e9ecef; border-radius: 0 0 12px 12px;">
            <p>Dear Parent/Guardian,</p>
            <p>This is to inform you that your ward <strong>${student.name}</strong> (Roll: <strong>${student.roll}</strong>) has been marked <span style="color: #dc3545; font-weight: bold;">ABSENT</span> in the following quiz:</p>
            <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
              <tr><td style="padding: 8px; border: 1px solid #dee2e6; font-weight: bold;">Subject</td><td style="padding: 8px; border: 1px solid #dee2e6;">${subject}</td></tr>
              <tr><td style="padding: 8px; border: 1px solid #dee2e6; font-weight: bold;">Section</td><td style="padding: 8px; border: 1px solid #dee2e6;">${section}</td></tr>
              <tr><td style="padding: 8px; border: 1px solid #dee2e6; font-weight: bold;">Quiz Code</td><td style="padding: 8px; border: 1px solid #dee2e6; font-family: monospace;">${quizCode}</td></tr>
              <tr><td style="padding: 8px; border: 1px solid #dee2e6; font-weight: bold;">Score</td><td style="padding: 8px; border: 1px solid #dee2e6;">${student.score}/${student.total}</td></tr>
              <tr><td style="padding: 8px; border: 1px solid #dee2e6; font-weight: bold;">Result</td><td style="padding: 8px; border: 1px solid #dee2e6; color: #dc3545; font-weight: bold;">FAIL / ABSENT</td></tr>
            </table>
            <p>Students scoring below 16/${student.total} are automatically marked absent. Please ensure regular attendance and academic participation.</p>
            <p style="margin-top: 24px;">Regards,<br/><strong>SmartClass Administration</strong></p>
          </div>
        </div>
      `;

      if (RESEND_API_KEY && parentEmail) {
        try {
          const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${RESEND_API_KEY}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              from: "SmartClass <onboarding@resend.dev>",
              to: [parentEmail],
              subject: `[SmartClass] Absence Alert: ${student.name} — ${subject}`,
              html: emailBody,
            }),
          });

          if (res.ok) {
            results.push({ student: student.name, status: "sent", message: `Email sent to ${parentEmail}` });
          } else {
            const err = await res.text();
            results.push({ student: student.name, status: "failed", message: `Resend error: ${err}` });
          }
        } catch (e) {
          results.push({ student: student.name, status: "failed", message: e.message });
        }
      } else {
        console.log(`[MOCK EMAIL] To parent of ${student.name} (${parentEmail || 'no email'}): Absence alert for ${subject}`);
        results.push({
          student: student.name,
          status: parentEmail ? "mock" : "skipped",
          message: parentEmail
            ? `Email logged (no Resend API key): would send to ${parentEmail}`
            : "No parent email configured for this student",
        });
      }
    }

    return new Response(JSON.stringify({ success: true, results }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in send-absent-email:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
