/**
 * Sets a new blog admin username and password on Vercel (production):
 *
 *   npm run admin:reset
 *
 * The password is typed twice in this terminal and never shown, saved or sent:
 * only its scrypt hash goes to Vercel, as a Secret. Needs the Vercel CLI,
 * signed in and linked to the project. Deploy afterwards: running deployments
 * keep the old values. Previews that share these variables change too.
 */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { askNewPassword, hashPassword, openPrompt } from "./admin-password.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const USERNAME = /^[A-Za-z0-9._-]{3,100}$/;

async function askCredentials() {
  const prompt = openPrompt();
  try {
    const username = (await prompt.ask("Admin username: ")).trim();
    if (!USERNAME.test(username)) throw new Error("Use 3 or more letters, digits, dots, dashes or underscores.");
    return { username, password: await askNewPassword(prompt) };
  } finally {
    prompt.close();
  }
}

/** The value travels through stdin, so it never appears in the process list. */
function setOnVercel(name, value) {
  const command = `vercel env update ${name} --environment production --sensitive --yes`;
  // A shell is needed to find vercel.cmd on Windows; `name` is a constant from this file.
  const result = spawnSync(command, { cwd: root, shell: true, input: value, stdio: ["pipe", "ignore", "inherit"] });
  if (result.status !== 0) throw new Error(`Vercel did not accept ${name}. Check \`vercel whoami\`, then run this again.`);
}

async function main() {
  if (!process.stdin.isTTY) throw new Error("Run this in a terminal: it asks for the password.");
  const { username, password } = await askCredentials();
  const hash = await hashPassword(password);
  setOnVercel("ADMIN_USERNAME", username);
  setOnVercel("ADMIN_PASSWORD_HASH", hash);
  process.stderr.write("Saved on Vercel. Deploy to use it: push to master, or redeploy in the Vercel dashboard.\n");
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
