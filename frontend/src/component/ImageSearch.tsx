import Select_ImageProcess from "./Select_ImageProcess";
import React, { useState } from "react";
import ShowResultsImages from "./ShowResultsImages";

const ImageSearch = React.memo(
  ({
    setQueryImage,
    queryImage,
    setRawImage,
    rawImage,
    setCroppedFile,
    Cropedfile,
    IscropImage,
    setIsCropImage,
    similerImageResult,
    setSimilerResult,
    setLoadingImageSearch,
    loadingImageSearch,
  }: {
    setQueryImage: (val: any) => void;
    queryImage: any;
    setRawImage: (val: any) => void;
    rawImage: null | any;
    Cropedfile: null | any;
    setCroppedFile: (val: any) => void;
    IscropImage: boolean;
    setSimilerResult: (val: any) => void;
    similerImageResult: any;
    setIsCropImage: (val: boolean) => void;
    loadingImageSearch: boolean;
    setLoadingImageSearch: (val: boolean) => void;
  }) => {
    return (
      <div className="max-w-325 mt-5 m-auto">
        <Select_ImageProcess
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
        <>
          {similerImageResult && similerImageResult.success ? (
            <ShowResultsImages
              similerImageResult={similerImageResult}
              loadingImageSearch={loadingImageSearch}
            />
          ) : (
            ""
          )}
        </>
      </div>
    );
  },
);
export default ImageSearch;
