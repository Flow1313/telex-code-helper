import express from "express";
import bodyParser from "body-parser";

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const app = express();
app.use(bodyParser.json());

// Helper: basic code helper logic
function generateReply(text: string) {
  const t = text.toLowerCase();

  if (t.includes("reverse") && t.includes("python")) {
    return "In Python you can reverse a string with `s[::-1]`.\n\nExample:\n```py\ns = 'hello'\nprint(s[::-1])  # 'olleh'\n```";
  }

  if (t.match(/debug|error|stack/)) {
    return "Please paste the error message and the relevant code block (specify language). I can help debug step-by-step.";
  }

  if (t.includes("help") && t.includes("javascript")) {
    return "For JS: `arr.reverse()` mutates arrays; to copy+reverse use `[...arr].reverse()`.\nIf you want a string reversed: `str.split('').reverse().join('')`.";
  }

  // Default short help + clarification ask
  return "I can help with code examples, debugging, and explanations. Tell me: (1) language, (2) paste code or error, (3) what you want.";
}

// A2A incoming webhook (Telex => your agent)
app.post("/a2a", async (req, res) => {
  try {
    // Telex A2A JSON will include fields like type, text, channel, sender (example)
    const body = req.body || {};
    const text = (body.text || body.message || "").toString();

    // Validate minimal fields (defensive)
    if (!text) {
      return res.status(400).json({ error: "No text provided" });
    }

    const replyText = generateReply(text);

    // A2A response: valid JSON for Telex
    const responsePayload = {
      type: "message",
      text: replyText,
      // echo the channel back so Telex knows which channel to post into
      channel: body.channel || body.channelId || null,
      meta: {
        // optional: we can include a short confidence/agent id
        agent: "code-helper-agent",
        timestamp: new Date().toISOString()
      }
    };

    // Send reply to Telex (some setups expect you to return the response immediately)
    // Return 200 with the JSON response
    return res.json(responsePayload);
  } catch (err: any) {
    console.error("Error handling request", err);
    return res.status(500).json({ error: "internal_server_error" });
  }
});

app.get("/", (_req, res) => {
  res.send("Code Helper Agent is alive");
});

app.listen(PORT, () => {
  console.log(`Code Helper Agent listening on ${PORT}`);
});