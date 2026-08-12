import { useEffect, useState } from "react";
import ShowQueryImage from "./ShowQueryImage";
import { useMutation } from "@tanstack/react-query";
import { api } from "../lib/axios";
import { motion, AnimatePresence } from "framer-motion";
import React from "react";
import {
  FaCloudUploadAlt,
  FaSearch,
  FaArrowLeft,
  FaSyncAlt,
} from "react-icons/fa";

const CaptionSearch = React.memo(
  ({
    queryImage,
    loadCaption,
    setLoadCaption,
    setSearchNewCaption,
    SearchNewCaption,
    setQueryCaptionImage,
    QueryCaptionImage,
    setCaptionResult,
    captionResult,
    setFallbackImageForQuerySearchImage,
    fallbackImageForQuerySearchImage,
  }: {
    queryImage: any;
    loadCaption: boolean;
    setLoadCaption: (val: boolean) => void;
    setSearchNewCaption: (val: boolean) => void;
    SearchNewCaption: boolean;
    setQueryCaptionImage: (val: File | any | null) => void;
    QueryCaptionImage: null | File;
    setCaptionResult: (val: any) => void;
    captionResult: any;
    setFallbackImageForQuerySearchImage: (val: null | File) => void;
    fallbackImageForQuerySearchImage: File | null;
  }) => {
    const [tiggerToSearchWithSimilerImage, settiggerToSearchWithSimilerImage] =
      useState(false);

    const mutation = useMutation({
      mutationFn: async () => {
        setLoadCaption(true);
        const formdata = new FormData();
        formdata.append(
          "image",
          QueryCaptionImage ? QueryCaptionImage : queryImage,
        );

        const res = await api.post("/findCaptionForImages", formdata, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        return res.data;
      },
      onSuccess: (data) => {
        console.log("Caption Result:", data);
        setCaptionResult(() => data);
        setTimeout(() => {
          window.scrollBy({
            top: 150,
            behavior: "smooth",
          });
        }, 100);
      },
      onError: (error) => {
        console.error("Mutation Error:", error);
      },
      onSettled: () => {
        setLoadCaption(false);
      },
    });
    console.log(captionResult);
    const handleSearch = () => mutation.mutate();

    useEffect(() => {
      if (
        !SearchNewCaption &&
        !QueryCaptionImage &&
        queryImage &&
        !fallbackImageForQuerySearchImage
      ) {
        setFallbackImageForQuerySearchImage(queryImage);
      }
    }, [queryImage]);

    if (captionResult && captionResult.success) {
      return (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="flex flex-col items-center p-4  backdrop-blur-sm rounded-[2.5rem] m-auto mt-2"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="relative group rounded-3xl overflow-hidden border-4 border-white mb-8"
          >
            <ShowQueryImage
              file={
                QueryCaptionImage
                  ? QueryCaptionImage
                  : fallbackImageForQuerySearchImage
                    ? fallbackImageForQuerySearchImage
                    : queryImage
              }
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="w-full bg-linear-to-br from-gray-50 to-white p-6 rounded-2xl border border-gray-100 mb-8 text-center"
          >
            <p className="text-[10px] uppercase tracking-[0.2em] text-blue-500 font-black mb-2">
              Generated Caption
            </p>

            <motion.p
              initial={{ filter: "blur(10px)", opacity: 0 }}
              animate={{ filter: "blur(0px)", opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="text-xl font-medium text-gray-800 leading-relaxed italic"
            >
              "{captionResult.caption}"
            </motion.p>
          </motion.div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="group flex items-center gap-3 bg-gray-900 hover:bg-black px-8 py-4 rounded-2xl text-white font-bold transition-all cursor-pointer"
            onClick={() => {
              setSearchNewCaption(true);
              setCaptionResult(null);
              setQueryCaptionImage(null);
            }}
          >
            <FaSyncAlt className="group-hover:rotate-180 transition-transform duration-700 text-blue-400" />
            <span className="tracking-wide text-sm">Try Another Search</span>
          </motion.button>
        </motion.div>
      );
    }

    return (
      <div className="flex justify-center items-center">
        <div className="rounded-3xl w-fit transition-all">
          <AnimatePresence mode="wait">
            {QueryCaptionImage && !tiggerToSearchWithSimilerImage ? (
              <motion.div
                key="new-image-preview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex flex-col items-center"
              >
                <div className="w-fit rounded-2xl flex justify-center overflow-hidden  mb-3">
                  <ShowQueryImage file={QueryCaptionImage} />
                </div>

                <div className="flex gap-4 w-full justify-between">
                  <button
                    className="flex items-center justify-center gap-2 px-3 py-2 border-2 border-gray-100 text-gray-600 rounded-xl hover:bg-gray-50 font-medium transition-all cursor-pointer"
                    disabled={loadCaption}
                    onClick={() => {
                      setSearchNewCaption(true);
                      setQueryCaptionImage(null);
                    }}
                  >
                    <FaArrowLeft size={14} /> Back
                  </button>
                  <button
                    className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3  py-2 rounded-xl font-bold transition-all  disabled:bg-gray-700 cursor-pointer active:scale-95"
                    disabled={loadCaption}
                    onClick={handleSearch}
                  >
                    {loadCaption ? (
                      <span className="animate-pulse">Searching...</span>
                    ) : (
                      <>
                        <FaSearch size={14} /> Generate Caption
                      </>
                    )}
                  </button>
                </div>

                {queryImage && (
                  <div className="mt-3 pt-2 border-t border-gray-100 w-full flex flex-col items-center">
                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-3">
                      Alternative Option
                    </p>
                    <button
                      className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-50 text-indigo-700 rounded-xl font-semibold hover:bg-indigo-100 transition-colors cursor-pointer"
                      disabled={loadCaption}
                      onClick={() => {
                        settiggerToSearchWithSimilerImage(true);
                        setQueryCaptionImage(null);
                      }}
                    >
                      Use Similar Image Instead
                    </button>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="alternate-view"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="w-full"
              >
                {queryImage && !SearchNewCaption ? (
                  <div className="flex flex-col items-center">
                    <div className="p-1 rounded-2xl mb-6">
                      <ShowQueryImage file={queryImage} />
                    </div>
                    <button
                      className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-4 rounded-2xl font-bold transition-all  cursor-pointer active:scale-95 disabled:bg-gray-700"
                      disabled={loadCaption}
                      onClick={handleSearch}
                    >
                      {loadCaption
                        ? "Processing..."
                        : "Search Caption for this Image"}
                    </button>
                    <p
                      className="mt-6 text-sm font-semibold text-blue-600 hover:text-blue-800 cursor-pointer transition-colors"
                      onClick={() => setSearchNewCaption(true)}
                    >
                      Choose a different image
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <label
                      htmlFor="captionImage"
                      className="w-full flex flex-col items-center justify-center py-12 px-4 border-3 border-dashed border-gray-200 rounded-3xl bg-gray-600  hover:border-blue-400 transition-all group cursor-pointer"
                    >
                      <div className="p-4 bg-white rounded-full shadow-md text-blue-500 group-hover:scale-110 transition-transform duration-300 mb-4">
                        <FaCloudUploadAlt size={40} />
                      </div>
                      <span className="text-lg font-bold text-gray-100">
                        Select Image
                      </span>
                      <span className="text-sm text-gray-100 mt-1">
                        Upload an image to generate its caption
                      </span>
                    </label>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <input
            type="file"
            id="captionImage"
            className="hidden"
            accept="image/*"
            disabled={loadCaption}
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                setQueryCaptionImage(e.target.files[0]);
                setSearchNewCaption(false);
              }
            }}
          />
        </div>
      </div>
    );
  },
);

export default CaptionSearch;
