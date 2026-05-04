import { anthropic } from "@ai-sdk/anthropic";
import { generateText, stepCountIs, tool, type ModelMessage } from "ai";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { z } from "zod";

const webSearch = tool({
  description:
    "Search the web for up-to-date information. Use this whenever the user asks about current events, recent news, prices, real-time data, or anything that may have changed after your training cutoff.",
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
    const apiKey = process.env.TAVILY_API_KEY;
    if (!apiKey) {
      return { error: "TAVILY_API_KEY is not set in the environment." };
    }

    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: apiKey,
        query,
        max_results: maxResults,
        search_depth: "basic",
        include_answer: true,
      }),
    });

    if (!res.ok) {
      return { error: `Tavily request failed: ${res.status} ${await res.text()}` };
    }

    const data = (await res.json()) as {
      answer?: string;
      results: Array<{ title: string; url: string; content: string }>;
    };

    return {
      answer: data.answer ?? null,
      results: data.results.map((r) => ({
        title: r.title,
        url: r.url,
        snippet: r.content,
      })),
    };
  },
});

const SYSTEM_PROMPT = `You are a helpful research agent. When the user asks something that benefits from current information, call the \`webSearch\` tool. After gathering evidence, answer in the user's language. Always cite sources with markdown links like [title](url).`;

async function runAgent(messages: ModelMessage[]): Promise<string> {
  const result = await generateText({
    model: anthropic("claude-sonnet-4-6"),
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
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("ANTHROPIC_API_KEY is not set. Copy .env.example to .env and fill it in.");
    process.exit(1);
  }

  const rl = createInterface({ input, output });
  const messages: ModelMessage[] = [];

  console.log("Vercel AI SDK search agent. Type 'exit' to quit.\n");

  while (true) {
    const userInput = (await rl.question("you> ")).trim();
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
