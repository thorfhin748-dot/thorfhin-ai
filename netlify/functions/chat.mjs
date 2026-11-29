export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  try {
 const { history, model, mode, prompt, imageModel } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: { message: "Server API key is not configured." } },
        { status: 500 }
      );
    }

    const isImage = mode === "image";
    const chosenModel = isImage
      ? (imageModel || "gemini-3.1-flash-image")
      : (model || "gemini-3.5-flash-lite");

    const contents = isImage
      ? [{ role: "user", parts: [{ text: prompt || "" }] }]
      : history;

    const payload = isImage
      ? {
          contents,
          generationConfig: {
            responseModalities: ["TEXT", "IMAGE"]
          }
        }
      : { contents };

    const apiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${chosenModel}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }
    );

   const data = await apiRes.json();
    return Response.json(data, { status: apiRes.status });
  } catch (err) {
    return Response.json(
      { error: { message: "Backend proxy error." } },
      { status: 500 }
    );
  }
};
