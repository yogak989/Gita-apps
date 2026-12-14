fufunction extractReplyText(data) {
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
      // Abaikan blok pemikiran internal ("thought")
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

        const finalInput = body.chapterContext
          ? `[Konteks: ${body.chapterContext}]\n\nPertanyaan: ${promptText}`
          : promptText;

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
              instructions:
                "Anda adalah asisten tanya jawab Bhagawad Gita yang netral, jelas, dan informatif.",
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
};nction extractReplyText(data) {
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
      if (typeof node.text === "string" && node.text.trim()) {
        collected.push(node.text.trim());
      }
      if (node.content !== undefined) walk(node.content);
      if (node.parts !== undefined) walk(node.parts);
      if (node.outputs !== undefined) walk(node.outputs);
      if (node.output !== undefined) walk(node.output);
    }
  };

  walk(data.outputs);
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
