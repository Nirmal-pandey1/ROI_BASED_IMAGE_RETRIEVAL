import { AnimatePresence, motion } from "framer-motion";
import React from "react";
type Props = {
  setTabs: (val: string) => void;
  Tabs: string;
};
const variants = {
  hidden: { opacity: 0, x: 50 },
  visible: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -50 },
};

const Header = React.memo(({ setTabs, Tabs }: Props) => {
  return (
    <motion.div className="flex flex-col overflow-hidden sticky top-0">
      <motion.div
        initial={{ opacity: 0, scale: 1.1, y: -10, filter: "blur(15px)" }}
        animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="text-center font-black text-3xl md:text-5xl tracking-tighter md:mb-8 mb-4"
      >
        <span className="relative inline-block bg-clip-text text-transparent bg-[linear-gradient(110deg,#e2e8f0,45%,#fbbf24,55%,#e2e8f0)] bg-size-[200%_100%] animate-shimmer italic tracking-[1px] font-black md:tracking-[4px]">
          ROI BASED IMAGE RETRIEVAL
        </span>

        <style
          dangerouslySetInnerHTML={{
            __html: `
    @keyframes shimmer {
      from { background-position: 200% 0; }
      to { background-position: -200% 0; }
    }
    .animate-shimmer {
      animation: shimmer 3s infinite linear;
    }
  `,
          }}
        />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center w-full  bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 overflow-hidden"
      >
        <div className="flex-1 flex justify-center relative border-r border-white/10">
          <button
            onClick={() => setTabs("Search similler Image")}
            className={`w-full py-4 px-2 cursor-pointer transition-all duration-300 relative z-10 uppercase tracking-widest text-xs md:text-sm
        ${Tabs === "Search similler Image" ? "text-white font-black" : "text-gray-400 hover:text-white"}`}
          >
            Search Images
            <AnimatePresence>
              {Tabs === "Search similler Image" && (
                <motion.div
                  layoutId="underline"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-600 shadow-[0_-4px_10px_rgba(59,130,246,0.8)]"
                />
              )}
            </AnimatePresence>
          </button>
        </div>

        <div className="flex-1 flex justify-center relative">
          <button
            onClick={() => setTabs("Find Caption For Images")}
            className={`w-full py-4 px-2 cursor-pointer transition-all duration-300 relative z-10 uppercase tracking-widest text-xs md:text-sm
        ${Tabs !== "Search similler Image" ? "text-white font-black" : "text-gray-400 hover:text-white"}`}
          >
            Find Caption
            <AnimatePresence>
              {Tabs === "Find Caption For Images" && (
                <motion.div
                  layoutId="underline"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-600 shadow-[0_-4px_10px_rgba(59,130,246,0.8)]"
                />
              )}
            </AnimatePresence>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
});

export default Header;
