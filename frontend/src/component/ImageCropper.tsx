import { useEffect, useRef, useState } from "react";

type Mode = "idle" | "drawing" | "moving";

function ImageCropper({
  file,
  Cropedfile,
  setCroppedFile,
}: {
  file: null | File;
  Cropedfile: File;
  setCroppedFile: (file: File | null) => void;
}) {
  const [cropped, setCropped] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [cursor, setCursor] = useState("crosshair");
  const [mode, setMode] = useState<Mode>("idle");
  const [start, setStart] = useState<{ x: number; y: number } | null>(null);
  const [rect, setRect] = useState<{
    x: number;
    y: number;
    size: number;
  } | null>(null);

  const offsetRef = useRef({ x: 0, y: 0 });

  const clamp = (val: number, min: number, max: number) =>
    Math.max(min, Math.min(val, max));

  useEffect(() => {
    if (!Cropedfile) {
      setCroppedFile(file);
    }
  }, []);

  useEffect(() => {
    const image = new Image();
    image.src = URL.createObjectURL(file!);

    image.onload = () => {
      setImg(image);

      const canvas = canvasRef.current!;
      const ctx = canvas.getContext("2d", {
        willReadFrequently: true,
      })!;

      canvas.width = 400;
      canvas.height = 300;

      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    };
  }, [file]);

  useEffect(() => {
    if (!img) return;

    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d", {
      willReadFrequently: true,
    })!;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    if (rect) {
      ctx.strokeStyle = "red";
      ctx.lineWidth = 2;
      ctx.strokeRect(rect.x, rect.y, rect.size, rect.size);
    }
  }, [rect, img]);

  useEffect(() => {
    if (!rect || !img) return;
    if (rect.size <= 0) return;

    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d", {
      willReadFrequently: true,
    })!;

    const imageData = ctx.getImageData(rect.x, rect.y, rect.size, rect.size);

    const newCanvas = document.createElement("canvas");
    newCanvas.width = rect.size;
    newCanvas.height = rect.size;

    const newCtx = newCanvas.getContext("2d")!;
    newCtx.putImageData(imageData, 0, 0);


    setCropped(newCanvas.toDataURL());

    newCanvas.toBlob((blob) => {
      if (!blob) return;

      const file = new File([blob], "cropped.png", {
        type: "image/png",
      });

      setCroppedFile(file);
    }, "image/png");
  }, [rect, img]);

  const getMousePos = (e: any) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handleMouseDown = (e: any) => {
    const pos = getMousePos(e);
    const padding = 8;

    if (
      rect &&
      pos.x >= rect.x - padding &&
      pos.x <= rect.x + rect.size + padding &&
      pos.y >= rect.y - padding &&
      pos.y <= rect.y + rect.size + padding
    ) {
      setMode("moving");
      setCursor("grabbing");

      offsetRef.current = {
        x: pos.x - rect.x,
        y: pos.y - rect.y,
      };
    } else {
      setMode("drawing");
      setCursor("crosshair");
      setStart(pos);
      setRect(null);
      setCropped(null);
      setCroppedFile(null); 
    }
  };

  const handleMouseMove = (e: any) => {
    const pos = getMousePos(e);
    const canvas = canvasRef.current!;


    if (rect) {
      const padding = 8;

      const isInside =
        pos.x >= rect.x - padding &&
        pos.x <= rect.x + rect.size + padding &&
        pos.y >= rect.y - padding &&
        pos.y <= rect.y + rect.size + padding;

      if (mode === "moving") {
        setCursor("grabbing");
      } else if (isInside) {
        setCursor("grab");
      } else {
        setCursor("crosshair");
      }
    }

    if (mode === "drawing" && start) {
      const x = Math.min(start.x, pos.x);
      const y = Math.min(start.y, pos.y);

      const size = Math.min(
        Math.abs(pos.x - start.x),
        Math.abs(pos.y - start.y),
      );

      const safeX = clamp(x, 0, canvas.width);
      const safeY = clamp(y, 0, canvas.height);

      const safeSize = Math.min(
        size,
        canvas.width - safeX,
        canvas.height - safeY,
      );

      setRect({
        x: safeX,
        y: safeY,
        size: safeSize,
      });
    }

    if (mode === "moving" && rect) {
      const newX = clamp(
        pos.x - offsetRef.current.x,
        0,
        canvas.width - rect.size,
      );

      const newY = clamp(
        pos.y - offsetRef.current.y,
        0,
        canvas.height - rect.size,
      );

      setRect({
        ...rect,
        x: newX,
        y: newY,
      });
    }
  };

  const stop = () => {
    setMode("idle");
    setCursor("grab");
  };

  return (
    <div className="flex justify-center mt-2 pl-30 items-start gap-4">
      <canvas
        ref={canvasRef}
        className="border rounded h-70 w-90"
        style={{ cursor }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stop}
        onMouseLeave={stop}
      />

      <div className="text-center w-32 h-32">
        {cropped && (
          <>
            <p className="text-sm font-semibold">Live Preview</p>
            <img
              src={cropped}
              className="w-32 h-32 object-cover border rounded"
            />
          </>
        )}
      </div>
    </div>
  );
}

export default ImageCropper;
