import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const client = new Client({ name: "fixdesk-mcp-test", version: "1.0.0" });
const calls: { method?: string; url?: string; cookie?: string; body: string }[] = [];
const api = createServer(async (req, res) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  calls.push({
    method: req.method,
    url: req.url,
    cookie: req.headers.cookie,
    body: Buffer.concat(chunks).toString(),
  });

  res.setHeader("Content-Type", "application/json");
  if (req.url === "/api/auth/login") {
    res.setHeader("Set-Cookie", ["other=ignored; Path=/", "token=synthetic; HttpOnly; Path=/"]);
    res.end("{}");
  } else if (req.headers.cookie !== "token=synthetic") {
    res.writeHead(401).end("{}");
  } else if (req.url === "/api/categories") {
    res.end(JSON.stringify([{ id: 3, name: "Omrežje" }]));
  } else if (req.method === "POST" && req.url === "/api/tickets") {
    res.writeHead(201).end(JSON.stringify({ ticket: { id: 42, status: "OPEN" } }));
  } else if (req.url === "/api/tickets?q=%2342&status=OPEN&priority=HIGH") {
    res.end(JSON.stringify([{ id: 42 }, { id: 41 }]));
  } else {
    res.writeHead(404).end("{}");
  }
});

before(async () => {
  api.listen(0, "127.0.0.1");
  await once(api, "listening");
  const address = api.address();
  assert(address && typeof address !== "string");

  await client.connect(new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL("../src/index.ts", import.meta.url))],
    env: {
      FIXDESK_API_URL: `http://127.0.0.1:${address.port}`,
      FIXDESK_MCP_EMAIL: "agent@example.test",
      FIXDESK_MCP_SECRET: "synthetic-test-secret",
    },
  }));
});

after(async () => {
  await client.close();
  if (api.listening) {
    api.close();
    await once(api, "close");
  }
});

test("objavi tri orodja in berljiv vir s podatkovnim modelom", async () => {
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((tool) => tool.name).sort(), [
    "create_ticket", "list_categories", "list_tickets",
  ]);
  assert.equal(tools.find((tool) => tool.name === "list_categories")?.annotations?.readOnlyHint, true);

  const { resources } = await client.listResources();
  assert.deepEqual(resources.map((resource) => resource.uri), ["fixdesk://ticket-model"]);
  const { contents } = await client.readResource({ uri: resources[0].uri });
  assert("text" in contents[0]);
  assert.match(contents[0].text, /IN_PROGRESS/);
});

test("prebere kategorije, odda zahtevek in ga poišče prek prijavljenega API-ja", async () => {
  const categories = await client.callTool({ name: "list_categories", arguments: {} });
  assert.deepEqual(categories.content, [{ type: "text", text: '[{"id":3,"name":"Omrežje"}]' }]);
  assert.deepEqual(JSON.parse(calls.at(-2)?.body ?? ""), {
    email: "agent@example.test", password: "synthetic-test-secret",
  });

  const result = await client.callTool({
    name: "create_ticket",
    arguments: { title: " Izpad VPN ", description: "Test", categoryId: 3, impact: "MEDIUM", urgency: "HIGH" },
  });
  assert.deepEqual(result.content, [{ type: "text", text: '{"ticket":{"id":42,"status":"OPEN"}}' }]);
  assert.deepEqual(JSON.parse(calls.at(-1)?.body ?? ""), {
    title: "Izpad VPN", description: "Test", categoryId: 3, impact: "MEDIUM", urgency: "HIGH",
  });

  const listed = await client.callTool({
    name: "list_tickets",
    arguments: { q: "#42", status: "OPEN", priority: "HIGH", limit: 1 },
  });
  assert.deepEqual(listed.content, [{ type: "text", text: '{"total":2,"tickets":[{"id":42}]}' }]);
  assert.deepEqual(calls.map(({ method, url, cookie }) => [method, url, cookie]), [
    ["POST", "/api/auth/login", undefined],
    ["GET", "/api/categories", "token=synthetic"],
    ["POST", "/api/auth/login", undefined],
    ["POST", "/api/tickets", "token=synthetic"],
    ["POST", "/api/auth/login", undefined],
    ["GET", "/api/tickets?q=%2342&status=OPEN&priority=HIGH", "token=synthetic"],
  ]);
});

test("neveljavne in dodatne argumente zavrne pred klicem API-ja", async () => {
  const callCount = calls.length;
  for (const [name, args] of [
    ["list_categories", { extra: true }],
    ["list_tickets", { status: "UNKNOWN" }],
    ["create_ticket", { title: "  ", description: "Test", categoryId: -1, impact: "LOW", urgency: "LOW" }],
  ] as const) {
    assert.equal((await client.callTool({ name, arguments: args })).isError, true);
  }
  assert.equal(calls.length, callCount);
});
