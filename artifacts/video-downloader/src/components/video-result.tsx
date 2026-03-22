import { motion } from "framer-motion";
import { Download, Clock, Eye, User, FileVideo, FileAudio, CheckCircle2 } from "lucide-react";
import type { VideoInfo, VideoFormat } from "@workspace/api-client-react";
import { formatDuration, formatNumber, formatBytes } from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface VideoResultProps {
  video: VideoInfo;
  selectedFormat: VideoFormat | null;
  onSelectFormat: (format: VideoFormat) => void;
  onDownload: () => void;
  isDownloading: boolean;
}

export function VideoResult({ 
  video, 
  selectedFormat, 
  onSelectFormat, 
  onDownload,
  isDownloading
}: VideoResultProps) {
  
  // Group formats roughly
  const videoFormats = video.formats.filter((f: VideoFormat) => f.vcodec && f.vcodec !== 'none');
  const audioFormats = video.formats.filter((f: VideoFormat) => (!f.vcodec || f.vcodec === 'none') && f.acodec && f.acodec !== 'none');

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-4xl mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8"
    >
      {/* Left Column: Metadata & Thumbnail */}
      <div className="lg:col-span-5 space-y-6">
        <div className="glass-card rounded-2xl overflow-hidden p-2 group">
          <div className="relative aspect-video rounded-xl overflow-hidden bg-black/50">
            {video.thumbnail ? (
              <img 
                src={video.thumbnail} 
                alt={video.title} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <FileVideo className="w-12 h-12 text-muted-foreground/30" />
              </div>
            )}
            {video.duration && (
              <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/80 backdrop-blur-md rounded-md text-xs font-medium text-white flex items-center gap-1.5 shadow-lg">
                <Clock className="w-3.5 h-3.5" />
                {formatDuration(video.duration)}
              </div>
            )}
          </div>
          
          <div className="p-4 space-y-4">
            <h2 className="font-display font-bold text-xl leading-tight line-clamp-2 text-white">
              {video.title}
            </h2>
            
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              {video.uploader && (
                <div className="flex items-center gap-1.5">
                  <User className="w-4 h-4 text-primary" />
                  <span className="truncate max-w-[120px]">{video.uploader}</span>
                </div>
              )}
              {video.viewCount && (
                <div className="flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-primary" />
                  <span>{formatNumber(video.viewCount)} views</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Download Options */}
      <div className="lg:col-span-7 glass-card rounded-2xl p-6 flex flex-col">
        <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
          <Download className="w-5 h-5 text-primary" />
          Select Quality
        </h3>

        <div className="flex-1 overflow-y-auto pr-2 -mr-2 space-y-6 max-h-[400px] scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
          
          {/* Video Formats */}
          {videoFormats.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-2 uppercase tracking-wider">
                <FileVideo className="w-4 h-4" /> Video & Audio
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {videoFormats.map((format: VideoFormat) => (
                  <button
                    key={format.formatId}
                    onClick={() => onSelectFormat(format)}
                    className={cn(
                      "flex flex-col text-left p-3 rounded-xl border transition-all duration-200 relative overflow-hidden",
                      selectedFormat?.formatId === format.formatId
                        ? "bg-primary/10 border-primary shadow-[0_0_15px_rgba(var(--primary),0.15)]"
                        : "bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10"
                    )}
                  >
                    <div className="flex justify-between items-start w-full mb-1">
                      <span className="font-semibold text-white">
                        {format.resolution || format.quality || 'Auto'}
                      </span>
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-white/10 text-white/80 uppercase">
                        {format.ext}
                      </span>
                    </div>
                    <div className="flex justify-between items-end w-full text-xs text-muted-foreground mt-1">
                      <span>{format.label || 'Standard'}</span>
                      <span>{formatBytes(format.filesize)}</span>
                    </div>
                    {selectedFormat?.formatId === format.formatId && (
                      <div className="absolute top-3 right-3 text-primary">
                         <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_hsl(var(--primary))]" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Audio Formats */}
          {audioFormats.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-2 uppercase tracking-wider">
                <FileAudio className="w-4 h-4" /> Audio Only
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {audioFormats.map((format: VideoFormat) => (
                  <button
                    key={format.formatId}
                    onClick={() => onSelectFormat(format)}
                    className={cn(
                      "flex flex-col text-left p-3 rounded-xl border transition-all duration-200 relative",
                      selectedFormat?.formatId === format.formatId
                        ? "bg-primary/10 border-primary shadow-[0_0_15px_rgba(var(--primary),0.15)]"
                        : "bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10"
                    )}
                  >
                    <div className="flex justify-between items-start w-full mb-1">
                      <span className="font-semibold text-white">
                        {format.quality || 'Standard'}
                      </span>
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-white/10 text-white/80 uppercase">
                        {format.ext}
                      </span>
                    </div>
                    <div className="flex justify-between items-end w-full text-xs text-muted-foreground mt-1">
                      <span>{format.label || 'Audio'}</span>
                      <span>{formatBytes(format.filesize)}</span>
                    </div>
                    {selectedFormat?.formatId === format.formatId && (
                      <div className="absolute top-3 right-3 text-primary">
                         <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_hsl(var(--primary))]" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 pt-6 border-t border-white/10">
          <button
            onClick={onDownload}
            disabled={!selectedFormat || isDownloading}
            className={cn(
              "w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all duration-300",
              (!selectedFormat || isDownloading) 
                ? "bg-white/5 text-white/40 cursor-not-allowed border border-white/5" 
                : "bg-primary text-primary-foreground shadow-[0_0_30px_hsl(var(--primary)/0.3)] hover:shadow-[0_0_40px_hsl(var(--primary)/0.5)] hover:-translate-y-1 hover:bg-primary/90"
            )}
          >
            {isDownloading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </>
            ) : (
              <>
                <Download className="w-6 h-6" />
                Download {selectedFormat?.ext.toUpperCase()}
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
