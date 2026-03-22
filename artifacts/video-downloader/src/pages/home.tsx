import { motion, AnimatePresence } from "framer-motion";
import { Link2, Sparkles, Youtube, Twitter, Instagram, ArrowRight, Loader2, PlaySquare } from "lucide-react";
import { Layout } from "@/components/layout";
import { VideoResult } from "@/components/video-result";
import { useVideoDownloader } from "@/hooks/use-video-downloader";
import { cn } from "@/lib/utils";

export default function Home() {
  const {
    url,
    setUrl,
    videoInfo,
    selectedFormat,
    setSelectedFormat,
    isFetchingInfo,
    isDownloading,
    handleGetInfo,
    handleDownload,
    reset
  } = useVideoDownloader();

  return (
    <Layout>
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex flex-col items-center justify-center min-h-[calc(100vh-160px)]">
        
        {/* Hero Section */}
        <AnimatePresence mode="wait">
          {!videoInfo && (
            <motion.div 
              key="hero"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -40, filter: "blur(10px)" }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="text-center max-w-3xl w-full"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-medium text-sm mb-8 backdrop-blur-sm shadow-[0_0_20px_hsl(var(--primary)/0.15)]">
                <Sparkles className="w-4 h-4" />
                <span>Premium Video Downloader</span>
              </div>
              
              <h1 className="text-5xl md:text-7xl font-display font-extrabold tracking-tight text-white mb-6 drop-shadow-2xl">
                Download any video <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-[#a882ff] to-[#7f52ff]">
                  in seconds.
                </span>
              </h1>
              
              <p className="text-lg md:text-xl text-muted-foreground mb-12 max-w-2xl mx-auto font-light">
                Paste a link from YouTube, Twitter, TikTok, Instagram or Reddit. High quality, no watermarks, completely free.
              </p>

              <form onSubmit={handleGetInfo} className="relative w-full max-w-2xl mx-auto group">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 to-accent/30 rounded-2xl blur-lg opacity-50 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative flex items-center glass p-2 rounded-2xl focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20 transition-all duration-300">
                  <div className="pl-4 pr-2 text-muted-foreground">
                    <Link2 className="w-6 h-6" />
                  </div>
                  <input
                    type="url"
                    required
                    placeholder="Paste video URL here..."
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="flex-1 bg-transparent border-none outline-none text-white text-lg placeholder:text-muted-foreground/60 h-14"
                  />
                  <button
                    type="submit"
                    disabled={isFetchingInfo || !url}
                    className="h-14 px-8 rounded-xl bg-white text-black font-bold flex items-center gap-2 hover:bg-white/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    {isFetchingInfo ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        Get Info <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </form>

              <div className="mt-14 flex items-center justify-center gap-8 text-muted-foreground/60">
                <div className="flex items-center gap-2 hover:text-white transition-colors duration-300">
                  <Youtube className="w-5 h-5" />
                  <span className="text-sm font-medium">YouTube</span>
                </div>
                <div className="flex items-center gap-2 hover:text-white transition-colors duration-300">
                  <Twitter className="w-5 h-5" />
                  <span className="text-sm font-medium">Twitter</span>
                </div>
                <div className="flex items-center gap-2 hover:text-white transition-colors duration-300">
                  <Instagram className="w-5 h-5" />
                  <span className="text-sm font-medium">Instagram</span>
                </div>
                <div className="flex items-center gap-2 hover:text-white transition-colors duration-300">
                  <PlaySquare className="w-5 h-5" />
                  <span className="text-sm font-medium">TikTok</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Section */}
        {videoInfo && (
          <div className="w-full flex flex-col items-center">
            <button 
              onClick={reset}
              className="text-muted-foreground hover:text-white flex items-center gap-2 mb-4 self-start lg:ml-[calc(50%-28rem)] transition-colors"
            >
              <ArrowRight className="w-4 h-4 rotate-180" />
              Download another video
            </button>
            <VideoResult 
              video={videoInfo} 
              selectedFormat={selectedFormat} 
              onSelectFormat={setSelectedFormat}
              onDownload={handleDownload}
              isDownloading={isDownloading}
            />
          </div>
        )}

      </div>
    </Layout>
  );
}
