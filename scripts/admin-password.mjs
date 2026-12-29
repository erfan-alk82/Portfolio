/**
 * Terminal prompts and password hashing shared by hash-password.mjs and
 * reset-admin.mjs. The hash format matches src/server/auth/password.ts:
 * scrypt:17:8:1:<salt>:<hash> (base64url).
 */
import { randomBytes, scrypt } from "node:crypto";
import { createInterface } from "node:readline";

const LOG_N = 17;
const BLOCK_SIZE = 8;
const PARALLELISM = 1;
const MIN_LENGTH = 12;
const MAX_TRIES = 3;

/**
 * One reader for every question. A new reader per question would take the
 * second half of a "\r\n" Enter (or a pasted line ending) as an empty answer.
 */
export function openPrompt() {
  const rl = createInterface({ input: process.stdin, output: process.stderr, terminal: true, crlfDelay: Infinity, historySize: 0 });
  const echo = rl._writeToOutput.bind(rl);
  const lines = [];
  let waiting = null;
  let hidden = false;
  rl._writeToOutput = (text) => {
    if (!hidden) echo(text);
  };
  rl.on("line", (line) => {
    if (waiting) waiting(line);
    else lines.push(line);
  });
  rl.on("SIGINT", () => {
    process.stderr.write("\nCancelled; nothing changed.\n");
    process.exit(130);
  });

  async function ask(question, { hide = false } = {}) {
    hidden = false;
    rl.setPrompt(question);
    rl.prompt();
    hidden = hide;
    const answer = lines.length > 0 ? lines.shift() : await new Promise((resolve) => (waiting = resolve));
    waiting = null;
    hidden = false;
    if (hide) process.stderr.write("\n");
    return answer;
  }
  return { ask, close: () => rl.close() };
}

/** Asks for a new password twice, without echo, and explains what to fix. */
export async function askNewPassword(prompt) {
  for (let attempt = 1; attempt <= MAX_TRIES; attempt++) {
    const password = await prompt.ask("Admin password (hidden while you type): ", { hide: true });
    if (password.length < MIN_LENGTH) {
      process.stderr.write(`Use at least ${MIN_LENGTH} characters.\n`);
      continue;
    }
    if (password === (await prompt.ask("Repeat password: ", { hide: true }))) return password;
    process.stderr.write("The passwords do not match. Try again.\n");
  }
  throw new Error("No password was set; nothing changed.");
}

export function hashPassword(password) {
  const salt = randomBytes(16);
  return new Promise((resolve, reject) => {
    scrypt(
      password.normalize("NFKC"),
      salt,
      64,
      { N: 2 ** LOG_N, r: BLOCK_SIZE, p: PARALLELISM, maxmem: 256 * 1024 * 1024 },
      (error, key) =>
        error
          ? reject(error)
          : resolve(["scrypt", LOG_N, BLOCK_SIZE, PARALLELISM, salt.toString("base64url"), key.toString("base64url")].join(":")),
    );
  });
}
