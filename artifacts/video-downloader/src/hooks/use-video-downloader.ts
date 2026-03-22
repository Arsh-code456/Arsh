import { useState } from "react";
import { useGetVideoInfo } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import type { VideoInfo, VideoFormat } from "@workspace/api-client-react";

export function useVideoDownloader() {
  const { toast } = useToast();
  const [url, setUrl] = useState("");
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<VideoFormat | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const infoMutation = useGetVideoInfo({
    mutation: {
      onSuccess: (data: VideoInfo) => {
        setVideoInfo(data);
        const mp4s = data.formats.filter((f: VideoFormat) => f.ext === 'mp4');
        if (mp4s.length > 0) {
          setSelectedFormat(mp4s[0]);
        } else if (data.formats.length > 0) {
          setSelectedFormat(data.formats[0]);
        }
      },
      onError: (error: any) => {
        toast({
          title: "Failed to get video info",
          description: error?.response?.data?.message || "Please check the URL and try again.",
          variant: "destructive",
        });
        setVideoInfo(null);
        setSelectedFormat(null);
      }
    }
  });

  const handleGetInfo = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!url.trim()) {
      toast({ title: "Please enter a URL", variant: "destructive" });
      return;
    }
    infoMutation.mutate({ data: { url } });
  };

  const handleDownload = async () => {
    if (!videoInfo || !selectedFormat) return;

    const formatType = ['mp4', 'mp3', 'webm'].includes(selectedFormat.ext.toLowerCase())
      ? selectedFormat.ext.toLowerCase() as 'mp4' | 'mp3' | 'webm'
      : 'mp4';

    setIsDownloading(true);

    try {
      const response = await fetch(`${import.meta.env.BASE_URL}api/video/download`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: videoInfo.url,
          formatId: selectedFormat.formatId,
          format: formatType,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error((errData as any)?.message || `Download failed (${response.status})`);
      }

      const contentDisposition = response.headers.get('Content-Disposition') || '';
      const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/);
      const filename = filenameMatch
        ? decodeURIComponent(filenameMatch[1])
        : `video.${formatType}`;

      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);

      toast({
        title: "Download complete!",
        description: `Saved as ${filename}`,
      });
    } catch (err: any) {
      toast({
        title: "Download failed",
        description: err.message || "Something went wrong while downloading.",
        variant: "destructive",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const reset = () => {
    setUrl("");
    setVideoInfo(null);
    setSelectedFormat(null);
    infoMutation.reset();
  };

  return {
    url,
    setUrl,
    videoInfo,
    selectedFormat,
    setSelectedFormat,
    isFetchingInfo: infoMutation.isPending,
    isDownloading,
    handleGetInfo,
    handleDownload,
    reset
  };
}
