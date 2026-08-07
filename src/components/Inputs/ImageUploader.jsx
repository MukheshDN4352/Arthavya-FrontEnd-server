import React, { useRef, useState } from "react";
import { LuUpload, LuX } from "react-icons/lu";
import toast from "react-hot-toast";
import { compressImage } from "../../utils/imageCompression";
import { validateImageFile, MAX_ATTACHMENTS } from "../../utils/helper";

let nextImageId = 0;

// A single unified list of "slots" is passed in/out via `images` + `onChange`:
//   existing (already-uploaded) slot -> { type: "existing", url, publicId }
//   newly-picked (not-yet-uploaded)  -> { type: "new", id, previewUrl, base64 }
const ImageUploader = ({ images, onChange, disabled, label = "Receipt / Photos (optional)" }) => {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const remainingSlots = MAX_ATTACHMENTS - images.length;

  const handleFiles = async (fileList) => {
    if (disabled || remainingSlots <= 0) return;

    const files = Array.from(fileList);
    if (files.length > remainingSlots) {
      toast.error(`You can only add up to ${MAX_ATTACHMENTS} images in total`);
    }
    const filesToProcess = files.slice(0, remainingSlots);
    if (!filesToProcess.length) return;

    setIsProcessing(true);
    try {
      const newSlots = [];
      for (const file of filesToProcess) {
        const error = validateImageFile(file);
        if (error) {
          toast.error(error);
          continue;
        }
        const base64 = await compressImage(file);
        newSlots.push({
          type: "new",
          id: `img_${nextImageId++}`,
          previewUrl: base64,
          base64,
        });
      }
      if (newSlots.length) {
        onChange([...images, ...newSlots]);
      }
    } catch {
      toast.error("Failed to process image");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemove = (slot) => {
    onChange(
      images.filter((img) =>
        slot.type === "new" ? img.id !== slot.id : img.publicId !== slot.publicId
      )
    );
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      handleFiles(e.dataTransfer.files);
    }
  };

  return (
    <div>
      <label className="text-sm text-text-secondary font-medium">{label}</label>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-2">
        {images.map((slot) => (
          <div
            key={slot.type === "new" ? slot.id : slot.publicId}
            className="relative aspect-square rounded-md overflow-hidden border border-border-hairline bg-surface-sunken"
          >
            <img
              src={slot.type === "new" ? slot.previewUrl : slot.url}
              alt="attachment preview"
              className="w-full h-full object-cover"
            />
            {!disabled && (
              <button
                type="button"
                onClick={() => handleRemove(slot)}
                className="
                  absolute top-1 right-1
                  p-1 rounded-full
                  bg-black/60 text-white
                  hover:bg-danger/80
                  transition-colors duration-150
                "
              >
                <LuX size={12} />
              </button>
            )}
          </div>
        ))}

        {remainingSlots > 0 && !disabled && (
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`
              aspect-square rounded-md
              border-2 border-dashed
              flex flex-col items-center justify-center gap-1
              cursor-pointer transition-colors duration-150
              ${
                isDragging
                  ? "border-primary bg-primary-subtle"
                  : "border-border-strong bg-surface-sunken hover:bg-glass-surface-strong"
              }
            `}
          >
            {isProcessing ? (
              <span className="text-[11px] text-text-tertiary">Processing...</span>
            ) : (
              <>
                <LuUpload className="text-text-tertiary" size={18} />
                <span className="text-[11px] text-text-tertiary text-center px-1">
                  Drop or click
                </span>
              </>
            )}
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        multiple
        className="hidden"
        disabled={disabled || remainingSlots === 0}
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <p className="text-[11px] text-text-tertiary mt-2">
        Up to {MAX_ATTACHMENTS} images · JPG, PNG or WEBP
      </p>
    </div>
  );
};

export default ImageUploader;
