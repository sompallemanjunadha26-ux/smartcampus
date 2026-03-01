import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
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

    // Check for Twilio credentials
    const TWILIO_SID = Deno.env.get("TWILIO_ACCOUNT_SID");
    const TWILIO_TOKEN = Deno.env.get("TWILIO_AUTH_TOKEN");
    const TWILIO_PHONE = Deno.env.get("TWILIO_PHONE_NUMBER");

    const results: { student: string; status: string; message: string }[] = [];

    for (const student of absentStudents) {
      const smsBody = `[SmartClass Alert] Dear Parent, your ward ${student.name} (${student.roll}) was marked ABSENT in ${subject} (Section ${section}) — Quiz ${quizCode}. Score: ${student.score}/${student.total}. Please contact the department for details.`;

      if (TWILIO_SID && TWILIO_TOKEN && TWILIO_PHONE && student.parentPhone) {
        // Real Twilio SMS
        try {
          const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_SID}/Messages.json`;
          const res = await fetch(twilioUrl, {
            method: "POST",
            headers: {
              "Authorization": `Basic ${btoa(`${TWILIO_SID}:${TWILIO_TOKEN}`)}`,
              "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({
              To: student.parentPhone,
              From: TWILIO_PHONE,
              Body: smsBody,
            }),
          });

          if (res.ok) {
            results.push({ student: student.name, status: "sent", message: `SMS sent to ${student.parentPhone}` });
          } else {
            const err = await res.text();
            results.push({ student: student.name, status: "failed", message: `Twilio error: ${err}` });
          }
        } catch (e) {
          results.push({ student: student.name, status: "failed", message: e.message });
        }
      } else {
        // Mock mode — log the message
        console.log(`[MOCK SMS] To parent of ${student.name}: ${smsBody}`);
        results.push({
          student: student.name,
          status: "mock",
          message: `SMS logged (no Twilio configured): ${smsBody.substring(0, 80)}...`,
        });
      }
    }

    return new Response(JSON.stringify({ success: true, results }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in send-absent-alerts:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
