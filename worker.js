export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat") {
      if (request.method === "OPTIONS") {
        return new Response(null, {
          status: 204,
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization",
          },
        });
      }

      if (request.method !== "POST") {
        return new Response(JSON.stringify({ error: "Method Not Allowed" }), {
          status: 405,
          headers: { "Content-Type": "application/json" },
        });
      }

      try {
        if (!env.GEMINI_API_KEY) {
          return new Response(
            JSON.stringify({ error: "GEMINI_API_KEY belum diatur di Worker gita-apps" }),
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

        const interactionRes = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/interactions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": env.GEMINI_API_KEY,
            },
            body: JSON.stringify({
              model: "gemini-3.5-flash-lite",
              system_instruction: systemInstruction,
              input: promptText,
            }),
          }
        );

        const data = await interactionRes.json();

        if (!interactionRes.ok) {
          return new Response(
            JSON.stringify({
              error: data?.error?.message || "Gagal menghubungi Interactions API",
            }),
            { status: interactionRes.status, headers: { "Content-Type": "application/json" } }
          );
        }

        const outputs = Array.isArray(data?.outputs) ? data.outputs : [];
        const reply =
          outputs
            .map((item) => item?.text || item?.content || "")
            .filter(Boolean)
            .join("\n") ||
          data?.output_text ||
          data?.text ||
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

    return env.ASSETS.fetch(request);
  },
};
