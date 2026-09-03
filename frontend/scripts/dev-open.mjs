import { spawn } from "node:child_process";
import { platform } from "node:os";

const url = "http://localhost:3000";
const npmCommand = platform() === "win32" ? "npm.cmd" : "npm";

const nextDev = spawn(npmCommand, ["run", "dev"], {
  stdio: "inherit",
  shell: false
});

const openBrowser = () => {
  if (platform() === "win32") {
    spawn("cmd", ["/c", "start", "", url], { detached: true, stdio: "ignore" }).unref();
    return;
  }
  if (platform() === "darwin") {
    spawn("open", [url], { detached: true, stdio: "ignore" }).unref();
    return;
  }
  spawn("xdg-open", [url], { detached: true, stdio: "ignore" }).unref();
};

const timer = setTimeout(openBrowser, 1800);

const shutdown = (signal) => {
  clearTimeout(timer);
  if (!nextDev.killed) nextDev.kill(signal);
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

nextDev.on("exit", (code) => {
  clearTimeout(timer);
  process.exit(code ?? 0);
});
