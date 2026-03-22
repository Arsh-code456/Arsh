import { Router, type IRouter } from "express";
import { spawn } from "child_process";
import path from "path";
import fs from "fs";
import os from "os";
import { GetVideoInfoBody, DownloadVideoBody } from "@workspace/api-zod";

const router: IRouter = Router();

function runYtDlp(args: string[]): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const workspaceDir = process.env.REPL_HOME || process.cwd().split("/workspace")[0] + "/workspace";
    const pythonLibs = path.join(workspaceDir, ".pythonlibs", "bin");
    const homePythonLibs = path.join(process.env.HOME || os.homedir(), ".pythonlibs", "bin");
    const env = {
      ...process.env,
      PATH: `${pythonLibs}:${homePythonLibs}:${process.env.PATH}`,
    };

    const proc = spawn("yt-dlp", args, { env });
    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (d) => (stdout += d.toString()));
    proc.stderr.on("data", (d) => (stderr += d.toString()));

    proc.on("close", (code) => {
      if (code === 0) {
        resolve({ stdout, stderr });
      } else {
        reject(new Error(stderr || `yt-dlp exited with code ${code}`));
      }
    });

    proc.on("error", (err) => reject(err));
  });
}

router.post("/info", async (req, res) => {
  const parseResult = GetVideoInfoBody.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({ error: "validation_error", message: "Invalid request body" });
    return;
  }

  const { url } = parseResult.data;

  try {
    const { stdout } = await runYtDlp([
      "--dump-json",
      "--no-playlist",
      "--no-warnings",
      url,
    ]);

    const info = JSON.parse(stdout);

    const formats: Array<{
      formatId: string;
      quality: string;
      ext: string;
      resolution: string;
      filesize?: number;
      vcodec?: string;
      acodec?: string;
      label: string;
    }> = [];

    if (info.formats) {
      const seen = new Set<string>();

      const videoFormats = info.formats
        .filter((f: any) => f.vcodec && f.vcodec !== "none" && f.acodec && f.acodec !== "none")
        .sort((a: any, b: any) => (b.height || 0) - (a.height || 0));

      for (const f of videoFormats) {
        const res = f.height ? `${f.height}p` : "unknown";
        const key = `${res}-${f.ext}`;
        if (!seen.has(key)) {
          seen.add(key);
          formats.push({
            formatId: f.format_id,
            quality: res,
            ext: f.ext || "mp4",
            resolution: f.resolution || res,
            filesize: f.filesize || f.filesize_approx || undefined,
            vcodec: f.vcodec,
            acodec: f.acodec,
            label: `${res} (${f.ext || "mp4"})`,
          });
        }
      }

      if (formats.length === 0) {
        const anyFormats = info.formats.filter((f: any) => f.ext).slice(0, 5);
        for (const f of anyFormats) {
          formats.push({
            formatId: f.format_id,
            quality: f.height ? `${f.height}p` : "auto",
            ext: f.ext || "mp4",
            resolution: f.resolution || "auto",
            filesize: f.filesize || undefined,
            label: `${f.height ? `${f.height}p` : "auto"} (${f.ext || "mp4"})`,
          });
        }
      }
    }

    formats.push({
      formatId: "bestaudio",
      quality: "audio",
      ext: "mp3",
      resolution: "audio only",
      label: "Audio only (mp3)",
    });

    res.json({
      title: info.title || "Unknown",
      thumbnail: info.thumbnail || undefined,
      duration: info.duration || undefined,
      uploader: info.uploader || info.channel || undefined,
      viewCount: info.view_count || undefined,
      formats,
      url,
    });
  } catch (err: any) {
    req.log.error({ err }, "Failed to get video info");
    res.status(500).json({
      error: "fetch_failed",
      message: err.message || "Failed to fetch video info. Make sure the URL is valid and supported.",
    });
  }
});

router.post("/download", async (req, res) => {
  const parseResult = DownloadVideoBody.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({ error: "validation_error", message: "Invalid request body" });
    return;
  }

  const { url, formatId, format } = parseResult.data;

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "yt-"));
  const outputTemplate = path.join(tmpDir, "%(title)s.%(ext)s");

  try {
    const args: string[] = [
      "--no-playlist",
      "--no-warnings",
      "-o", outputTemplate,
    ];

    if (format === "mp3") {
      args.push("-x", "--audio-format", "mp3", "--audio-quality", "0");
    } else if (formatId && formatId !== "bestaudio") {
      args.push("-f", `${formatId}+bestaudio/best[ext=${format}]/best`);
      args.push("--merge-output-format", format || "mp4");
    } else {
      args.push("-f", `best[ext=${format}]/best`);
    }

    args.push(url);

    await runYtDlp(args);

    const files = fs.readdirSync(tmpDir);
    if (files.length === 0) {
      throw new Error("No file was downloaded");
    }

    const filename = files[0];
    const filepath = path.join(tmpDir, filename);

    const stat = fs.statSync(filepath);
    const fileContent = fs.readFileSync(filepath);

    res.setHeader("Content-Disposition", `attachment; filename="${encodeURIComponent(filename)}"`);
    res.setHeader("Content-Type", format === "mp3" ? "audio/mpeg" : "video/mp4");
    res.setHeader("Content-Length", stat.size);

    res.send(fileContent);

    fs.rmSync(tmpDir, { recursive: true, force: true });
  } catch (err: any) {
    req.log.error({ err }, "Failed to download video");
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
    res.status(500).json({
      error: "download_failed",
      message: err.message || "Failed to download the video.",
    });
  }
});

export default router;
