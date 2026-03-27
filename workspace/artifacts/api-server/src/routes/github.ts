import { Router, type IRouter } from "express";
import { PushToGithubBody } from "@workspace/api-zod";
import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";

const router: IRouter = Router();

const EXCLUDE_DIRS = new Set([
  "node_modules",
  "dist",
  ".git",
  ".cache",
  ".config",
  ".local",
  "attached_assets",
]);

const EXCLUDE_FILES = new Set([
  ".env",
  ".replit",
  "replit.nix",
  ".DS_Store",
]);

const EXCLUDE_EXTENSIONS = [".log", ".tsbuildinfo"];

function shouldExclude(name: string, isDir: boolean): boolean {
  if (isDir && EXCLUDE_DIRS.has(name)) return true;
  if (!isDir && EXCLUDE_FILES.has(name)) return true;
  if (!isDir && EXCLUDE_EXTENSIONS.some((ext) => name.endsWith(ext))) return true;
  return false;
}

function copyDirRecursive(src: string, dest: string): void {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    if (shouldExclude(entry.name, entry.isDirectory())) continue;

    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile() || entry.isSymbolicLink()) {
      try {
        fs.copyFileSync(srcPath, destPath);
      } catch {
        // skip unreadable files
      }
    }
  }
}

router.post("/push", async (req, res) => {
  try {
    const body = PushToGithubBody.parse(req.body);
    const { token, repoUrl, commitMessage = "feat: şmAI project upload" } = body;

    const repoUrlWithToken = repoUrl.replace("https://", `https://${token}@`);

    // Workspace root is 3 levels up from artifacts/api-server
    const workspaceRoot = path.resolve(process.cwd(), "../../..");

    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "shmai-push-"));

    try {
      // Copy all workspace files (excluding node_modules, dist, etc.)
      copyDirRecursive(workspaceRoot, tempDir);

      // Write .gitignore
      const gitignore = `node_modules/\ndist/\n.env\n.env.*\n*.log\n.DS_Store\n*.tsbuildinfo\n.local/\n.replit\nreplit.nix\n`;
      fs.writeFileSync(path.join(tempDir, ".gitignore"), gitignore);

      // Init git and commit
      execSync(`git -C "${tempDir}" init`, { stdio: "pipe" });
      execSync(`git -C "${tempDir}" config user.email "shmai@replit.com"`, { stdio: "pipe" });
      execSync(`git -C "${tempDir}" config user.name "şmAI"`, { stdio: "pipe" });
      execSync(`git -C "${tempDir}" add -A`, { stdio: "pipe" });
      execSync(`git -C "${tempDir}" commit -m "${commitMessage}"`, { stdio: "pipe" });
      execSync(`git -C "${tempDir}" remote add origin "${repoUrlWithToken}"`, { stdio: "pipe" });

      // Try main branch first, then master
      try {
        execSync(`git -C "${tempDir}" push -u origin HEAD:main --force`, { stdio: "pipe" });
      } catch {
        execSync(`git -C "${tempDir}" push -u origin HEAD:master --force`, { stdio: "pipe" });
      }

      fs.rmSync(tempDir, { recursive: true, force: true });

      res.json({
        success: true,
        message: "Tüm proje dosyaları GitHub'a başarıyla aktarıldı!",
        repoUrl,
      });
    } catch (gitErr) {
      fs.rmSync(tempDir, { recursive: true, force: true });
      throw gitErr;
    }
  } catch (err) {
    req.log.error({ err }, "GitHub push failed");
    const message = err instanceof Error ? err.message : "GitHub push başarısız oldu";
    res.status(500).json({ error: message });
  }
});

export default router;
