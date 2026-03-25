// Start mobile app web with SEA disabled
const { spawn } = require("child_process");
const path = require("path");

const nodeDir = "C:\\Users\\Gursa\\Desktop\\vibecode\\node-v20.19.4-win-x64";
const projectDir = "C:\\Users\\Gursa\\Desktop\\vibecode\\apps\\mobile-app";

const env = {
  ...process.env,
  EXPO_NO_SEA: "1",
  EXPO_NO_TELEMETRY: "1",
};

const npxCmd = path.join(nodeDir, "npx.cmd");

console.log("Starting Mobile App Web...");

const child = spawn(
  npxCmd,
  ["expo", "start", "--web", "--port", "9500", "--no-dev"],
  {
    cwd: projectDir,
    env,
    stdio: "inherit",
    shell: true,
  },
);

child.on("exit", (code) => {
  console.log("Exited with code:", code);
});
