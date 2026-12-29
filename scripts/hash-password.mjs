/**
 * Prints an ADMIN_PASSWORD_HASH for the blog admin.
 *
 *   node scripts/hash-password.mjs                 # asks for the password (not echoed)
 *   printf %s "$PASSWORD" | node scripts/hash-password.mjs   # CI / scripts
 *
 * The password is read from the terminal or stdin, never from argv, so it does
 * not end up in shell history or the process list.
 */
import { askNewPassword, hashPassword, openPrompt } from "./admin-password.mjs";

function readStdin() {
  return new Promise((resolve, reject) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => (data += chunk));
    process.stdin.on("end", () => resolve(data.replace(/\r?\n$/, "")));
    process.stdin.on("error", reject);
  });
}

async function passwordFromTerminal() {
  const prompt = openPrompt();
  try {
    return await askNewPassword(prompt);
  } finally {
    prompt.close();
  }
}

async function main() {
  const password = process.stdin.isTTY ? await passwordFromTerminal() : await readStdin();
  if (!password) throw new Error("No password given.");
  process.stdout.write(`${await hashPassword(password)}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
