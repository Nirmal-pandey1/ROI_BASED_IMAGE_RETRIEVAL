import { AnimatePresence, motion } from "framer-motion";
function ShowResultsImages({
  similerImageResult,
  loadingImageSearch,
}: {
  similerImageResult: any;
  loadingImageSearch: boolean;
}) {
  console.log(similerImageResult);
  const getScoreColor = (score: number) => {
    if (score >= 0.8) return "text-green-500 font-bold";
    if (score >= 0.5) return "text-yellow-500 font-medium";
    return "text-red-500 font-normal";
  };

  const getRankColor = (index: number) => {
    if (index === 0) return "text-green-600 font-black scale-110";
    if (index === 1) return "text-green-500 font-bold";
    if (index === 2) return "text-yellow-600 font-semibold";
    return "text-gray-500 font-normal";
  };
  const path = "https://roi-based-image-retrieval.onrender.com";
  const path1 = "http://localhost:5000";
  return (
    <div className="w-full h-full mt-5 p-2">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8 p-3 rounded-2xl">
        <div className="flex justify-between items-center w-full gap-8">
          {similerImageResult?.caption && (
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">
                Caption
              </span>
              <p className="text-gray-800 font-semibold italic">
                "{similerImageResult.caption}"
              </p>
            </div>
          )}
          <div className="text-center">
            <span className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">
              Match Type
            </span>
            <p
              className={`text-sm font-bold ${similerImageResult?.match_type === "local" ? "text-green-600" : "text-indigo-600"}`}
            >
              {similerImageResult?.match_type.toUpperCase()}
            </p>
          </div>

          <div className="text-center">
            <span className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">
              Confidence
            </span>
            <p
              className={`text-sm font-bold ${similerImageResult?.confidence <= 0.5 ? "text-red-500" : "text-green-500"}`}
            >
              {similerImageResult?.confidence <= 0.5
                ? "Low Quality"
                : "High Precision"}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 overflow-hidden gap-10 justify-center items-center">
        <AnimatePresence>
          {similerImageResult?.results.map((v: any, i: number) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.2, duration: 0.2 }}
              whileHover={{ y: -5 }}
              className="relative w-full max-w-full bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-xl transition-all border border-gray-100 "
            >
              <div
                className={`absolute top-3 left-3 z-10 px-3 py-1 rounded-full text-xs font-black uppercase tracking-tighter ${getRankColor(i)}`}
              >
                Rank #{i + 1}
              </div>

              <div className="aspect-square w-full overflow-hidden bg-gray-50">
                <img
                  src={
                    similerImageResult.match_type == "local"
                      ? path + v.path
                      : v.path
                  }
                  alt="Result"
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                />
              </div>

              <div className="p-4 flex justify-between items-center bg-white">
                <div className="flex flex-col">
                  <span className="text-[10px] text-gray-400 font-bold uppercase">
                    Accuracy
                  </span>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="font-bold text-gray-700">Matched</span>
                  </div>
                </div>

                {similerImageResult.match_type == "local" && (
                  <div className="text-right">
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wide">
                      Score
                    </span>
                    <p
                      className={`text-xl font-black ${getScoreColor(v.score)}`}
                    >
                      {(v.score * 100).toFixed(1)}%
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default ShowResultsImages;
