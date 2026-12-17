"use client";

import Image from "next/image";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type SyntheticEvent,
} from "react";
import ReactCrop, {
  centerCrop,
  convertToPixelCrop,
  makeAspectCrop,
  type Crop,
  type PixelCrop,
} from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";

const allowedImageTypes = new Set([
  "image/avif",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const maximumImageSize = 10 * 1024 * 1024;

type ImageCropFieldProps = {
  accept: string;
  aspect: number;
  label: string;
  name: string;
};

function ImageCropField({
  accept,
  aspect,
  label,
  name,
}: ImageCropFieldProps) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const croppedInputRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const imageLoadId = useRef(0);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [sourceDimensions, setSourceDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [croppedPreviewUrl, setCroppedPreviewUrl] = useState<string | null>(
    null,
  );
  const [croppedDimensions, setCroppedDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [isCropApplied, setIsCropApplied] = useState(false);
  const [isApplyingCrop, setIsApplyingCrop] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!sourceUrl) return;
    return () => URL.revokeObjectURL(sourceUrl);
  }, [sourceUrl]);

  useEffect(() => {
    if (!croppedPreviewUrl) return;
    return () => URL.revokeObjectURL(croppedPreviewUrl);
  }, [croppedPreviewUrl]);

  useEffect(() => {
    const image = imageRef.current;
    const canvas = previewCanvasRef.current;
    if (!completedCrop || !image || !canvas) return;

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    const sourceX = Math.max(0, Math.round(completedCrop.x * scaleX));
    const sourceY = Math.max(0, Math.round(completedCrop.y * scaleY));
    const width = Math.min(
      Math.round(completedCrop.width * scaleX),
      image.naturalWidth - sourceX,
    );
    const height = Math.min(
      Math.round(completedCrop.height * scaleY),
      image.naturalHeight - sourceY,
    );
    if (width <= 0 || height <= 0) return;

    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) {
      setErrorMessage("Impossible de générer l’aperçu du recadrage.");
      return;
    }

    context.drawImage(
      image,
      sourceX,
      sourceY,
      width,
      height,
      0,
      0,
      width,
      height,
    );
  }, [completedCrop, sourceUrl]);

  function resetSelectedImage() {
    imageLoadId.current += 1;
    setSourceFile(null);
    setSourceUrl(null);
    setSourceDimensions(null);
    setCrop(undefined);
    setCompletedCrop(undefined);
    setCroppedPreviewUrl(null);
    setCroppedDimensions(null);
    setIsCropApplied(false);
    setErrorMessage(null);
    if (croppedInputRef.current) croppedInputRef.current.value = "";
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function selectImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    setErrorMessage(null);
    if (!allowedImageTypes.has(file.type)) {
      setErrorMessage("Format refusé. Utilisez JPEG, PNG, WebP, GIF ou AVIF.");
      return;
    }
    if (file.size > maximumImageSize) {
      setErrorMessage("L’image ne doit pas dépasser 10 Mo.");
      return;
    }

    const loadId = ++imageLoadId.current;
    const nextSourceUrl = URL.createObjectURL(file);
    setSourceFile(file);
    setSourceUrl(nextSourceUrl);
    setSourceDimensions(null);
    setCrop(undefined);
    setCompletedCrop(undefined);
    setCroppedPreviewUrl(null);
    setCroppedDimensions(null);
    setIsCropApplied(false);
    if (croppedInputRef.current) croppedInputRef.current.value = "";

    const probe = new window.Image();
    probe.onload = () => {
      if (imageLoadId.current !== loadId) {
        URL.revokeObjectURL(nextSourceUrl);
        return;
      }
      setSourceDimensions({
        width: probe.naturalWidth,
        height: probe.naturalHeight,
      });
    };
    probe.onerror = () => {
      URL.revokeObjectURL(nextSourceUrl);
      if (imageLoadId.current === loadId) {
        setSourceFile(null);
        setSourceUrl(null);
        setErrorMessage("Impossible d’ouvrir cette image. Choisissez un autre fichier.");
      }
    };
    probe.src = nextSourceUrl;
  }

  function initializeCrop(event: SyntheticEvent<HTMLImageElement>) {
    const image = event.currentTarget;
    const nextCrop =
      crop ??
      centerCrop(
        makeAspectCrop(
          { unit: "%", width: 90 },
          aspect,
          image.naturalWidth,
          image.naturalHeight,
        ),
        image.naturalWidth,
        image.naturalHeight,
      );
    const bounds = image.getBoundingClientRect();
    setCrop(nextCrop);
    setCompletedCrop(convertToPixelCrop(nextCrop, bounds.width, bounds.height));
  }

  async function applyCrop() {
    const canvas = previewCanvasRef.current;
    if (!canvas || !sourceFile || !canvas.width || !canvas.height) {
      setErrorMessage("Attendez que l’aperçu du recadrage soit prêt.");
      return;
    }

    setIsApplyingCrop(true);
    setErrorMessage(null);
    try {
      const outputType =
        sourceFile.type === "image/jpeg" ||
        sourceFile.type === "image/png" ||
        sourceFile.type === "image/webp"
          ? sourceFile.type
          : "image/png";
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(
          resolve,
          outputType,
          outputType === "image/jpeg" || outputType === "image/webp"
            ? 0.92
            : undefined,
        );
      });
      if (!blob) {
        throw new Error("Impossible de créer l’image recadrée.");
      }
      if (blob.size > maximumImageSize) {
        throw new Error(
          "L’image recadrée dépasse 10 Mo. Réduisez la zone ou utilisez une image plus légère.",
        );
      }

      const extension =
        blob.type === "image/jpeg"
          ? "jpg"
          : blob.type.split("/")[1] || "png";
      const baseName =
        sourceFile.name.replace(/\.[^.]+$/, "") || "image-de-couverture";
      const croppedFile = new File([blob], `${baseName}-recadree.${extension}`, {
        type: blob.type,
        lastModified: Date.now(),
      });
      const transfer = new DataTransfer();
      transfer.items.add(croppedFile);
      if (!croppedInputRef.current) {
        throw new Error("Le champ de fichier est indisponible.");
      }
      croppedInputRef.current.files = transfer.files;
      setCroppedPreviewUrl(URL.createObjectURL(croppedFile));
      setCroppedDimensions({ width: canvas.width, height: canvas.height });
      setIsCropApplied(true);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible de recadrer cette image.",
      );
    } finally {
      setIsApplyingCrop(false);
    }
  }

  function reopenCropEditor() {
    setIsCropApplied(false);
    setCroppedPreviewUrl(null);
    setCroppedDimensions(null);
    setErrorMessage(null);
    if (croppedInputRef.current) croppedInputRef.current.value = "";
  }

  return (
    <div className="space-y-2">
      <label className="block space-y-1.5" htmlFor={inputId}>
        <span className="text-sm font-semibold text-ink">{label}</span>
        <input
          accept={accept}
          className="block min-h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm text-ink file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-1 file:text-xs file:font-semibold file:text-brand"
          id={inputId}
          onChange={selectImage}
          ref={fileInputRef}
          type="file"
        />
      </label>
      <input
        aria-hidden="true"
        className="hidden"
        name={name}
        ref={croppedInputRef}
        tabIndex={-1}
        type="file"
      />
      <input
        name={`${name}CropPending`}
        type="hidden"
        value={sourceFile && !isCropApplied ? "true" : ""}
      />

      {sourceFile && !sourceDimensions && !errorMessage && (
        <p className="text-xs text-meta" role="status">
          Chargement de l’aperçu et du recadrage…
        </p>
      )}

      {sourceUrl && sourceDimensions && !isCropApplied && (
        <div className="space-y-3 rounded-xl border border-border bg-secondary/50 p-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-ink">
                Ajustez le cadrage
              </p>
              <p className="mt-1 text-xs text-meta">
                Faites glisser l’image et ajustez le cadre. Le résultat ci-dessous
                sera téléversé.
              </p>
            </div>
            <button
              className="text-xs font-semibold text-meta underline underline-offset-2 hover:text-editorial-accent"
              onClick={resetSelectedImage}
              type="button"
            >
              Annuler
            </button>
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(180px,1fr)]">
            <div className="min-w-0 overflow-hidden rounded-lg bg-brand/5 p-2">
              <ReactCrop
                aspect={aspect}
                crop={crop}
                onChange={(_, percentCrop) => setCrop(percentCrop)}
                onComplete={(pixelCrop) => setCompletedCrop(pixelCrop)}
              >
                <Image
                  alt="Image à recadrer"
                  className="block max-h-[42vh] w-auto max-w-full object-contain"
                  height={sourceDimensions.height}
                  onLoad={initializeCrop}
                  ref={imageRef}
                  src={sourceUrl}
                  unoptimized
                  width={sourceDimensions.width}
                />
              </ReactCrop>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold text-meta">
                Aperçu du recadrage
              </p>
              <div className="flex min-h-32 items-center justify-center overflow-hidden rounded-lg border border-border bg-white p-2">
                <canvas
                  aria-label="Aperçu de l’image recadrée"
                  className="max-h-48 max-w-full object-contain"
                  ref={previewCanvasRef}
                />
              </div>
              <button
                className="min-h-10 w-full rounded-md bg-brand px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={isApplyingCrop || !completedCrop}
                onClick={applyCrop}
                type="button"
              >
                {isApplyingCrop ? "Préparation…" : "Utiliser ce recadrage"}
              </button>
            </div>
          </div>
        </div>
      )}

      {sourceUrl && sourceDimensions && isCropApplied && croppedPreviewUrl && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-secondary/40 p-3">
          <Image
            alt="Aperçu de l’image recadrée"
            className="max-h-32 w-auto rounded-md border border-border object-contain"
            height={croppedDimensions?.height ?? sourceDimensions.height}
            src={croppedPreviewUrl}
            unoptimized
            width={croppedDimensions?.width ?? sourceDimensions.width}
          />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-ink">
              Aperçu prêt à téléverser
            </p>
            <p className="text-xs text-meta">
              L’image sera enregistrée après validation du formulaire.
            </p>
            <button
              className="text-xs font-semibold text-editorial-accent underline underline-offset-2"
              onClick={reopenCropEditor}
              type="button"
            >
              Modifier le recadrage
            </button>
          </div>
        </div>
      )}

      {errorMessage && (
        <p className="text-xs text-editorial-red" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

export { ImageCropField };
