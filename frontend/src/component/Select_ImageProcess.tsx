import { FaImage } from "react-icons/fa6";
import {
  FaArrowLeft,
  FaCheck,
  FaCrop,
  FaSearch,
  FaSyncAlt,
  FaCloudUploadAlt,
} from "react-icons/fa";
import ShowQueryImage from "./ShowQueryImage";
import ImageCropper from "./ImageCropper";
import { api } from "../lib/axios";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";

function Select_ImageProcess({
  setQueryImage,
  queryImage,
  setRawImage,
  rawImage,
  setCroppedFile,
  Cropedfile,
  IscropImage,
  setIsCropImage,
  setSimilerResult,
  similerImageResult,
  loadingImageSearch,
  setLoadingImageSearch,
}: {
  setQueryImage: (val: any) => void;
  queryImage: any;
  setRawImage: (val: any) => void;
  rawImage: null | any;
  Cropedfile: null | any;
  setCroppedFile: (val: any) => void;
  IscropImage: boolean;
  setSimilerResult: (val: any) => void;
  setIsCropImage: (val: boolean) => void;
  similerImageResult: any;
  loadingImageSearch: boolean;
  setLoadingImageSearch: (val: boolean) => void;
}) {
  const mutation = useMutation({
    mutationFn: async () => {
      if (!Cropedfile && !rawImage) return;
      setLoadingImageSearch(true);

      const fromdata = new FormData();
      fromdata.append("image", Cropedfile ? Cropedfile : rawImage);

      const res = await api.post("/similarImages", fromdata, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    },
    onSuccess: (data) => {
      setSimilerResult(() => data);
      setTimeout(() => {
        window.scrollBy({
          top: 250, 
          behavior: "smooth",
        });
      }, 100);
    },
    onError: (error) => {
      console.error(error);
    },
    onSettled: () => {
      setLoadingImageSearch(false);
    },
  });

  const handleSearchResults = () => mutation.mutate();

  return (
    <div className="w-full mx-auto p-4 flex justify-center">
      <AnimatePresence mode="wait">
        {!queryImage ? (
          <motion.div
            key="setup-phase"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="flex justify-center items-center"
          >
            {!rawImage ? (
              <motion.div
                key="select-step"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center"
              >
                <label htmlFor="file" className="w-full cursor-pointer group">
                  <div className="flex  flex-col items-center gap-4 border-3 border-dashed border-gray-200 rounded-3xl p-12 bg-gray-600  group-hover:border-blue-400 transition-all duration-300">
                    <div className="p-3 bg-white rounded-full shadow-md text-blue-500 group-hover:scale-110 transition-transform">
                      <FaCloudUploadAlt size={40} />
                    </div>
                    <div className="text-center">
                      <p className="text-xl font-bold text-gray-100">
                        Select Image to Start
                      </p>
                      <p className="text-sm text-gray-400 mt-1">
                        PNG, JPG or JPEG
                      </p>
                    </div>
                  </div>
                </label>
                <input
                  type="file"
                  id="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setRawImage(e.target.files?.[0])}
                />
              </motion.div>
            ) : !IscropImage ? (
              <motion.div
                key="preview-step"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex flex-col items-center"
              >
                <div className="rounded-2xl overflow-hidden   mb-6 ">
                  <ShowQueryImage file={rawImage} />
                </div>
                <div className="flex gap-4 justify-between w-full px-2">
                  <button
                    onClick={() => setRawImage(null)}
                    className="w-fit px-4 flex items-center justify-center gap-2 py-3 bg-white border-2 border-gray-100 text-gray-600 rounded-xl font-semibold hover:bg-gray-50 transition-all cursor-pointer"
                  >
                    <FaArrowLeft size={14} /> Back
                  </button>
                  <button
                    onClick={() => setIsCropImage(true)}
                    className="flex px-5 w-fit items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all cursor-pointer active:scale-95"
                  >
                    Next
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="crop-step"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center"
              >
                <div className="w-full rounded-2xl overflow-hidden mb-6">
                  <ImageCropper
                    file={rawImage}
                    setCroppedFile={setCroppedFile}
                    Cropedfile={Cropedfile!}
                  />
                </div>
                <div className="flex justify-around items-center w-full px-1">
                  <button
                    onClick={() => {
                      setCroppedFile(null);
                      setIsCropImage(false);
                    }}
                    className="flex items-center gap-2 py-3 px-3 border-2 border-gray-100 text-gray-600 rounded-xl font-semibold hover:bg-gray-50 cursor-pointer"
                  >
                    <FaArrowLeft size={14} /> Back
                  </button>
                  <button
                    onClick={() => {
                      setQueryImage(Cropedfile ? Cropedfile : rawImage);
                      setIsCropImage(false);
                    }}
                    className="px-4 flex items-center justify-center gap-2 py-3 bg-green-600 text-white rounded-xl font-bold  hover:bg-green-700 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="result-stage"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: 20 }}
            className="rounded-3xl justify-center flex flex-col items-center"
          >
            <div className="overflow-hidden mb-2">
              <ShowQueryImage file={Cropedfile ? Cropedfile : rawImage} />
            </div>

            <div className="w-full flex justify-center items-center">
              {loadingImageSearch ? (
                <div className="flex flex-col items-center py-4">
                  <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  <p className="mt-2 text-blue-600 font-medium animate-pulse">
                    Searching Similar Images...
                  </p>
                </div>
              ) : similerImageResult ? (
                <button
                  onClick={() => {
                    setRawImage(null);
                    setQueryImage(null);
                    setSimilerResult(null);
                    setCroppedFile(null);
                    setIsCropImage(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-green-600 text-white rounded-2xl font-bold  hover:bg-green-700 transition-all cursor-pointer active:scale-95"
                >
                  <FaSyncAlt /> Search Another
                </button>
              ) : (
                <div className="flex justify-around gap-4 w-full">
                  <button
                    onClick={() => {
                      setQueryImage(null);
                      setCroppedFile(null);
                      setIsCropImage(true);
                    }}
                    className="py-3 flex gap-2 items-center px-2 border-2 border-gray-100 text-gray-600 rounded-xl font-semibold hover:bg-gray-50 cursor-pointer"
                  >
                    <FaArrowLeft size={14} /> Back
                  </button>
                  <button
                    onClick={handleSearchResults}
                    className="flex px-3 items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all cursor-pointer"
                  >
                    <FaSearch size={14} /> Search Images
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Select_ImageProcess;
