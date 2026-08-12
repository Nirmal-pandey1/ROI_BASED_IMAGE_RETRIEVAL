import { useState } from "react";
import Header from "./component/Header";
import ReactQueryWrapper from "./wrapper/ReactQueryWrapper";
import { motion, AnimatePresence } from "framer-motion";
import ImageSearch from "./component/ImageSearch";
import CaptionSearch from "./component/CaptionSearch";

function App() {
  const [tabs, setTabs] = useState<string>("Search similler Image");
  const [queryImage, setQueryImage] = useState(null);
  const [rawImage, setRawImage] = useState<null | any>(null);
  const [Cropedfile, setCroppedFile] = useState<null | File>(null);
  const [IscropImage, setIsCropImage] = useState<boolean>(false);
  const [similerImageResult, setSimilerResult] = useState<any>(null);
  const [loadingImageSearch, setLoadingImageSearch] = useState<boolean>(false);

  //caption states
  const [loadCaption, setLoadCaption] = useState<boolean>(false);
  const [captionResult, setCaptionResult] = useState<null | any>(null);
  const [SearchNewCaption, setSearchNewCaption] = useState<boolean>(false);
  const [QueryCaptionImage, setQueryCaptionImage] = useState<null | File>(null);
  const [
    fallbackImageForQuerySearchImage,
    setFallbackImageForQuerySearchImage,
  ] = useState<null | File>(null);
  return (
    <ReactQueryWrapper>
      <div className="relative min-h-screen w-full overflow-x-hidden bg-[#030712] font-sans selection:bg-blue-500/30">
        <div className="fixed inset-0 z-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(17,24,39,1)_0%,rgba(3,7,18,1)_100%)]" />

          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 8, repeat: Infinity }}
            className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-900/20 blur-[120px]"
          />
          <motion.div
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 10, repeat: Infinity, delay: 1 }}
            className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/20 blur-[120px]"
          />

          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: `radial-gradient(1px 1px at 20px 30px, #fff, rgba(0,0,0,0)), radial-gradient(1px 1px at 40px 70px, #fff, rgba(0,0,0,0)), radial-gradient(1.5px 1.5px at 150px 150px, #fff, rgba(0,0,0,0))`,
            }}
          />
        </div>

        <div className="relative z-10 container mx-auto px-4 pb-0">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="pt-6"
          >
            <Header setTabs={setTabs} Tabs={tabs} />
          </motion.div>

          <main className="mt-8">
            <AnimatePresence mode="wait">
              {tabs === "Search similler Image" ? (
                <motion.div
                  key="image-search-tab"
                  initial={{ opacity: 0, y: 10, filter: "blur(10px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -10, filter: "blur(10px)" }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="backdrop-blur-xl rounded-[2rem]"
                >
                  <ImageSearch
                    setQueryImage={setQueryImage}
                    queryImage={queryImage}
                    rawImage={rawImage}
                    setCroppedFile={setCroppedFile}
                    setRawImage={setRawImage}
                    Cropedfile={Cropedfile}
                    IscropImage={IscropImage}
                    setIsCropImage={setIsCropImage}
                    similerImageResult={similerImageResult}
                    setSimilerResult={setSimilerResult}
                    setLoadingImageSearch={setLoadingImageSearch}
                    loadingImageSearch={loadingImageSearch}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="caption-search-tab"
                  initial={{ opacity: 0, y: 10, filter: "blur(10px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -10, filter: "blur(10px)" }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="backdrop-blur-xl rounded-[2rem]"
                >
                  <CaptionSearch
                    queryImage={queryImage}
                    loadCaption={loadCaption}
                    setLoadCaption={setLoadCaption}
                    SearchNewCaption={SearchNewCaption}
                    setSearchNewCaption={setSearchNewCaption}
                    setQueryCaptionImage={setQueryCaptionImage}
                    QueryCaptionImage={QueryCaptionImage}
                    setCaptionResult={setCaptionResult}
                    captionResult={captionResult}
                    fallbackImageForQuerySearchImage={fallbackImageForQuerySearchImage}
                    setFallbackImageForQuerySearchImage={setFallbackImageForQuerySearchImage}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </div>
      </div>
    </ReactQueryWrapper>
  );
}

export default App;
