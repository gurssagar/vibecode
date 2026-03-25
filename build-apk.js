// Fresh build with Node 20.19.4
const { spawn } = require("child_process");
const path = require("path");

const nodeDir = "C:\\Users\\Gursa\\Desktop\\vibecode\\node-v20.19.4-win-x64";
const projectDir = "C:\\Users\\Gursa\\Desktop\\vibecode\\apps\\mobile-app";
const androidDir = "C:\\AndroidSDK";

const env = {
  ...process.env,
  PATH: nodeDir + ";" + androidDir + ";" + process.env.PATH,
  ANDROID_HOME: androidDir,
  ANDROID_SDK_ROOT: androidDir,
  JAVA_HOME: "C:\\AndroidSDK\\jdk-17.0.11+9",
  CI: "true",
};

const npmCmd = path.join(nodeDir, "npm.cmd");
const npxCmd = path.join(nodeDir, "npx.cmd");

console.log(
  "Node version:",
  require("child_process").execSync(
    path.join(nodeDir, "node.exe") + " --version",
    { encoding: "utf8" },
  ),
);

console.log("\n=== Step 1: Install Dependencies ===");
const install = spawn(npmCmd, ["install", "--legacy-peer-deps"], {
  cwd: projectDir,
  env,
  stdio: "inherit",
  shell: true,
});

install.on("close", (code) => {
  console.log("Install finished with code:", code);
  if (code !== 0) return;

  console.log("\n=== Step 2: Prebuild Android ===");
  const prebuild = spawn(
    npxCmd,
    ["expo", "prebuild", "--platform", "android", "--clean"],
    {
      cwd: projectDir,
      env,
      stdio: "inherit",
      shell: true,
    },
  );

  prebuild.on("close", (code) => {
    console.log("Prebuild finished with code:", code);
    if (code !== 0) return;

    console.log("\n=== Step 3: Build APK ===");
    const build = spawn(
      npxCmd,
      ["expo", "run:android", "--no-install", "--variant", "release"],
      {
        cwd: projectDir,
        env,
        stdio: "inherit",
        shell: true,
      },
    );

    build.on("close", (code) => {
      console.log("Build finished with code:", code);
    });
  });
});
