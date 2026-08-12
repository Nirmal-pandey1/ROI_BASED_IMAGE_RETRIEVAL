function ShowQueryImage({ file }: { file: any }) {
  if (!file) return <></>;
  const imageUrls = URL.createObjectURL(file);

  return (
    <div className="">
      <img
        src={imageUrls}
        alt="QueryImage"
        className="h-60 w-80 rounded-2xl p-2"
      />
    </div>
  );
}

export default ShowQueryImage;
