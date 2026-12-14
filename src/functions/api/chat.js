export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    if (!env.GEMINI_API_KEY) {
      return new Response(
        JSON.stringify({ error: "GEMINI_API_KEY belum diatur di Cloudflare Pages" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const body = await request.json();
    const promptText =
      body.message ||
      body.prompt ||
      body.question ||
      (Array.isArray(body.messages) && body.messages[body.messages.length - 1]?.content) ||
      "";

    if (!promptText) {
      return new Response(
        JSON.stringify({ error: "Pesan tidak boleh kosong" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const systemInstruction = body.chapterContext
      ? `Anda adalah asisten tanya jawab Bhagawad Gita yang netral dan informatif. Konteks saat ini: ${body.chapterContext}.`
      : "Anda adalah asisten tanya jawab Bhagawad Gita yang netral dan informatif.";

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: systemInstruction }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: promptText }],
            },
          ],
        }),
      }
    );

    const data = await geminiRes.json();

    if (!geminiRes.ok) {
      return new Response(
        JSON.stringify({
          error: data?.error?.message || "Gagal menghubungi Gemini API",
        }),
        { status: geminiRes.status, headers: { "Content-Type": "application/json" } }
      );
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Maaf, tidak ada balasan yang dihasilkan.";

    return new Response(
      JSON.stringify({
        reply,
        response: reply,
        text: reply,
        message: reply,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message || "Terjadi kesalahan pada server" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      Allow: "POST, OPTIONS",
    },
  });
}
