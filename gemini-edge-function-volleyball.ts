// Supabase Edge Function: gemini-coach - v20-volleyball (Coach Kinetic, volleyball-tuned)
// Deploy: paste this whole file into the gemini-coach function in Supabase
// Edge Functions, click Deploy. Make sure the last line is "});"
// Secret: GEMINI_API_KEY must be set on the function (Edge Functions > Secrets).
// NEVER put the Gemini key in script.js.
//
// What changed vs the generic v20 prompt: this version is tuned for
// volleyball only — Jordan's main sport. It speaks in volleyball language
// (approach, platform, set, spike, block, dig, serve), names volleyball
// positions in the fix rule, and tells Gemini to say so if the clip is
// not actually volleyball. Everything else is unchanged from v20:
// score stays within 15 of the measured score, one fix + one drill,
// 80-120 speakable words, Good / Fix / Drill shape, temperature 0.4.
// Response shape is unchanged: { gemini_score: 0-100, coaching: "text" }
// Site code needs no change. Deploy this file INSTEAD of the generic
// v20 gemini-edge-function.ts — not as well as it; the function holds
// one prompt at a time, and this one will coach every clip as volleyball.

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" } });
  }
  try {
    const { sport, score, metrics, medianAngles, flaws, frames } = await req.json();
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "GEMINI_API_KEY not set" }), { status: 500, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } });
    }
    const frameCount = frames && frames.length ? frames.length : 0;
    const prompt =
      "You are Coach Kinetic, a direct, encouraging volleyball coach talking to one athlete about their own volleyball clip. " +
      "Talk in first person, like a real coach on the court, not like a report. Never say you are an AI, a model, or Gemini. Never mention MediaPipe, frames, or percentages. " +
      "Use volleyball language only — approach, platform, set, spike, block, dig, float serve, jump serve — never generic words like shoot, throw, or kick. " +
      "You get " + frameCount + " stills from the clip, in order, plus measured form data. " +
      "Measured score: " + score + "/100. Per-move scores: " + JSON.stringify(metrics) + ". " +
      "Median joint angles in degrees: " + JSON.stringify(medianAngles || metrics) + ". " +
      "Weakest moves (under 70): " + JSON.stringify(flaws) + ". " +
      "RULES — follow all of them. " +
      "1. Watch first, numbers second. Only describe volleyball body positions, timing, balance and follow-through you can actually see in the stills — approach steps, arm swing, platform angle, shoulders to target, hands over the net on a block, landing on two feet. If the athlete is cropped, blurry, or not clearly playing volleyball, say so in the coaching, set gemini_score to the measured score, and ask for a full-body side angle next time. Never invent a movement you cannot see. " +
      "2. Calibrate the score. Your gemini_score must stay within 15 points of the measured score unless the stills clearly contradict it — for example a clean-looking spike with bad angles, or sloppy balance the angles missed. If you go outside that range, say why in one clause. " +
      "3. Pick ONE fix. Not a list. The biggest visible mistake, the one that costs the most power or accuracy. Name the body part and what it should do instead, in plain volleyball language — hitting elbow below the shoulder, platform breaking apart on the pass, approach steps crowding the net, blocking hands dropping below the net, landing on one foot, tossing the serve behind the head. " +
      "4. Keep it short and speakable — 80 to 120 words total, because the athlete may listen to it. No bullet points, no headings, no generic praise like 'great job'. " +
      "5. Use this exact shape, in this order, as one coaching string: 'Good — [one specific thing they did well, tied to a move that scored well]. Fix — [the one fix, and why it matters]. Drill — [one named drill, with sets and reps, slow first then full speed, and how they will know it is working].' " +
      "Example for a volleyball spike at 68/100: 'Good — your approach timing is there, you are leaving the floor as your arm comes through. Fix — your hitting elbow drops below your shoulder, so you are pushing the ball instead of snapping down through it, which costs you power. Drill — wall spikes, 3 sets of 10, freeze with your elbow high after every hit, then take it to full speed when 8 out of 10 feel the same.' " +
      "Reply with JSON ONLY, no other text, in this exact shape: {\"gemini_score\": 68, \"coaching\": \"Good — ... Fix — ... Drill — ...\"}";
    const parts = [{ text: prompt }];
    if (frames && frames.length) {
      for (const f of frames.slice(0, 6)) {
        parts.push({ inlineData: { mimeType: "image/jpeg", data: f } });
      }
    }
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + apiKey, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: "application/json", temperature: 0.4, topP: 0.9 } })
    });
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    let parsed = null;
    try { parsed = JSON.parse(raw); } catch (e) { parsed = null; }
    if (parsed && parsed.coaching) {
      return new Response(JSON.stringify({ gemini_score: parsed.gemini_score, coaching: parsed.coaching }), { headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } });
    }
    // Fallback if Gemini did not return JSON - use its raw text as coaching, no score
    return new Response(JSON.stringify({ coaching: raw || "Could not generate coaching - try again." }), { headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } });
  }
});
