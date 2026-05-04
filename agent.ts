import "dotenv/config";
import { openai } from "@ai-sdk/openai";
import { generateText, stepCountIs, tool, type ModelMessage } from "ai";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { z } from "zod";

const webSearch = tool({
  description:
    "Search the web with Brave Search for up-to-date information. Use this whenever the user asks about current events, recent news, prices, real-time data, or anything that may have changed after your training cutoff.",
  inputSchema: z.object({
    query: z.string().describe("The search query."),
    maxResults: z
      .number()
      .int()
      .min(1)
      .max(10)
      .default(5)
      .describe("How many results to return."),
  }),
  execute: async ({ query, maxResults }) => {
    const apiKey = process.env.BRAVE_SEARCH_API_KEY;
    if (!apiKey) {
      return { error: "BRAVE_SEARCH_API_KEY is not set in the environment." };
    }

    const url = new URL("https://api.search.brave.com/res/v1/web/search");
    url.searchParams.set("q", query);
    url.searchParams.set("count", String(maxResults));

    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        "Accept-Encoding": "gzip",
        "X-Subscription-Token": apiKey,
      },
    });

    if (!res.ok) {
      return {
        error: `Brave Search request failed: ${res.status} ${await res.text()}`,
      };
    }

    const data = (await res.json()) as {
      web?: {
        results?: Array<{
          title: string;
          url: string;
          description?: string;
          age?: string;
        }>;
      };
    };

    const results = (data.web?.results ?? []).slice(0, maxResults).map((r) => ({
      title: r.title,
      url: r.url,
      snippet: r.description ?? "",
      age: r.age ?? null,
    }));

    return { results };
  },
});

const SYSTEM_PROMPT = `You are a helpful research agent. When the user asks something that benefits from current information, call the \`webSearch\` tool. After gathering evidence, answer in the user's language. Always cite sources with markdown links like [title](url).`;

const MODEL_ID = process.env.OPENAI_MODEL ?? "gpt-5.5";

async function runAgent(messages: ModelMessage[]): Promise<string> {
  const result = await generateText({
    model: openai(MODEL_ID),
    system: SYSTEM_PROMPT,
    messages,
    tools: { webSearch },
    stopWhen: stepCountIs(8),
    onStepFinish: ({ toolCalls }) => {
      for (const call of toolCalls ?? []) {
        const args = JSON.stringify(call.input);
        process.stderr.write(`\n[tool] ${call.toolName}(${args})\n`);
      }
    },
  });

  messages.push(...result.response.messages);
  return result.text;
}

async function main() {
  if (!process.env.OPENAI_API_KEY) {
    console.error("OPENAI_API_KEY is not set. Copy .env.example to .env and fill it in.");
    process.exit(1);
  }

  const rl = createInterface({ input, output });
  let closed = false;
  rl.once("close", () => {
    closed = true;
  });

  const messages: ModelMessage[] = [];

  console.log(`Vercel AI SDK search agent (model: ${MODEL_ID}). Type 'exit' to quit.\n`);

  while (!closed) {
    let userInput: string;
    try {
      userInput = (await rl.question("you> ")).trim();
    } catch {
      break;
    }
    if (!userInput) continue;
    if (userInput === "exit" || userInput === "quit") break;

    messages.push({ role: "user", content: userInput });
    try {
      const reply = await runAgent(messages);
      console.log(`\nagent> ${reply}\n`);
    } catch (err) {
      console.error("\n[error]", err instanceof Error ? err.message : err, "\n");
      messages.pop();
    }
  }

  rl.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
