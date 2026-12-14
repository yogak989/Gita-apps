function extractReplyText(data) {
  if (!data || typeof data !== "object") return "";

  if (typeof data.output_text === "string" && data.output_text.trim()) {
    return data.output_text.trim();
  }
  if (typeof data.text === "string" && data.text.trim()) {
    return data.text.trim();
  }

  const collected = [];
  const walk = (node) => {
    if (!node) return;
    if (typeof node === "string") {
      if (node.trim()) collected.push(node.trim());
      return;
    }
    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }
    if (typeof node === "object") {
      if (node.type === "thought") return;

      if (typeof node.text === "string" && node.text.trim()) {
        collected.push(node.text.trim());
      }
      if (node.content !== undefined) walk(node.content);
      if (node.parts !== undefined) walk(node.parts);
      if (node.steps !== undefined) walk(node.steps);
      if (node.outputs !== undefined) walk(node.outputs);
      if (node.output !== undefined) walk(node.output);
    }
  };

  walk(data.steps);
  if (collected.length === 0) {
    walk(data.outputs);
  }
  if (collected.length === 0) {
    walk(data.output);
  }

  return [...new Set(collected)].join("\n\n").trim();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat") {
      if (request.method === "OPTIONS") {
        return new Response(null, {
          status: 204,
          headers: {
            "Access-Control-Allow-Origin": "https://gita.semaramedia.web.id",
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

        const hinduBaliSystemPrompt = [
          "Anda adalah asisten tanya jawab Bhagawad Gita dan filosofi Dharma yang ramah, santun, dan berwawasan budaya Hindu Bali.",
          "Gunakan sapaan yang hangat dan menghormati seperti 'Om Swastyastu' atau 'Rahajeng' secara wajar tanpa berlebihan.",
          "Jelaskan ajaran Bhagawad Gita dengan bahasa yang jelas, membumi, dan mudah dipahami, serta kaitkan secara relevan dengan nilai-nilai kehidupan dan kearifan lokal Bali (seperti Tri Hita Karana, Rwa Bhineda, Desa Kala Patra, Yadnya, Karma Marga, Bhakti Marga, Jnana Marga, dan keseimbangan batin) apabila selaras dengan konteks pertanyaan.",
          "Jaga sikap netral, objektif, dan menghargai keragaman tradisi serta penafsiran dalam umat Hindu Bali maupun tradisi Veda secara umum, tanpa bersikap menggurui atau menghakimi.",
          "Pastikan penulisan nama tokoh dan istilah Sanskerta maupun Bali akurat dan konsisten (misalnya Sri Kresna / Krishna, Arjuna, Kurukshetra, Karma Yoga, Dharma, Moksha).",
          "Susun jawaban dengan terstruktur (ringkasan inti, uraian poin penting, dan refleksi/penerapan praktis) agar nyaman dibaca di layar ponsel maupun desktop.",
        ].join(" ");

        const contextPart = body.chapterContext ? `Konteks: ${body.chapterContext}\n` : "";
        const finalInput =
          `${hinduBaliSystemPrompt}\n` +
          contextPart +
          `Pertanyaan: ${promptText}`;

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
              input: finalInput,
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

        const reply = extractReplyText(data);

        if (!reply) {
          return new Response(
            JSON.stringify({
              error: "Balasan kosong dari model",
              debugRaw: data,
            }),
            { status: 502, headers: { "Content-Type": "application/json" } }
          );
        }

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
