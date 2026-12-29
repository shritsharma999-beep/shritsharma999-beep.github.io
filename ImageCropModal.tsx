import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Crop, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';

type AspectPreset = '4:3' | '1:1' | '4:5';

const ASPECT_RATIO_VALUES: Record<AspectPreset, number> = {
  '4:3': 4 / 3,
  '1:1': 1,
  '4:5': 4 / 5,
};

interface ImageCropModalProps {
  src: string;
  fileName: string;
  allowSkip?: boolean;
  onCancel: () => void;
  onSkip?: () => void;
  onConfirm: (croppedFile: File) => void;
}

export function ImageCropModal({
  src,
  fileName,
  allowSkip = false,
  onCancel,
  onSkip,
  onConfirm,
}: ImageCropModalProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(null);
  const [aspect, setAspect] = useState<AspectPreset>('4:3');
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ pointerX: number; pointerY: number; startX: number; startY: number } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setError('');
  }, [src, aspect]);

  const computeFrameMetrics = () => {
    const container = containerRef.current;
    if (!container || !naturalSize) return null;
    const cw = container.clientWidth;
    const ch = container.clientHeight;
    if (cw === 0 || ch === 0) return null;

    const targetRatio = ASPECT_RATIO_VALUES[aspect];
    let frameW = cw - 32;
    let frameH = frameW / targetRatio;
    if (frameH > ch - 32) {
      frameH = ch - 32;
      frameW = frameH * targetRatio;
    }

    const baseScale = Math.max(frameW / naturalSize.w, frameH / naturalSize.h);
    const displayScale = baseScale * zoom;
    const drawW = naturalSize.w * displayScale;
    const drawH = naturalSize.h * displayScale;

    const maxOffsetX = Math.max(0, (drawW - frameW) / 2);
    const maxOffsetY = Math.max(0, (drawH - frameH) / 2);

    return { cw, ch, frameW, frameH, drawW, drawH, displayScale, maxOffsetX, maxOffsetY };
  };

  const clampOffset = (x: number, y: number, nextZoom = zoom) => {
    const container = containerRef.current;
    if (!container || !naturalSize) return { x, y };
    const cw = container.clientWidth;
    const ch = container.clientHeight;
    const targetRatio = ASPECT_RATIO_VALUES[aspect];
    let frameW = cw - 32;
    let frameH = frameW / targetRatio;
    if (frameH > ch - 32) {
      frameH = ch - 32;
      frameW = frameH * targetRatio;
    }
    const baseScale = Math.max(frameW / naturalSize.w, frameH / naturalSize.h);
    const drawW = naturalSize.w * baseScale * nextZoom;
    const drawH = naturalSize.h * baseScale * nextZoom;
    const maxX = Math.max(0, (drawW - frameW) / 2);
    const maxY = Math.max(0, (drawH - frameH) / 2);

    return {
      x: Math.min(maxX, Math.max(-maxX, x)),
      y: Math.min(maxY, Math.max(-maxY, y)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startX: offset.x,
      startY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.pointerX;
    const dy = e.clientY - dragStartRef.current.pointerY;
    setOffset(clampOffset(dragStartRef.current.startX + dx, dragStartRef.current.startY + dy));
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleZoomChange = (nextZoom: number) => {
    const safeZoom = Math.min(3, Math.max(1, nextZoom));
    setZoom(safeZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, safeZoom));
  };

  const handleApplyCrop = async () => {
    const img = imgRef.current;
    const metrics = computeFrameMetrics();
    if (!img || !metrics || !naturalSize) {
      setError('Image is still loading. Please try again.');
      return;
    }

    setProcessing(true);
    setError('');
    try {
      const { frameW, frameH, drawW, drawH, displayScale } = metrics;
      const srcX = (drawW / 2 - frameW / 2 - offset.x) / displayScale;
      const srcY = (drawH / 2 - frameH / 2 - offset.y) / displayScale;
      const srcW = frameW / displayScale;
      const srcH = frameH / displayScale;

      const maxOutWidth = 1200;
      const outW = Math.min(maxOutWidth, Math.max(400, Math.round(srcW)));
      const outH = Math.round(outW / ASPECT_RATIO_VALUES[aspect]);

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Could not initialize image cropper.');

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, outW, outH);
      ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, outW, outH);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (result) => {
            if (result) resolve(result);
            else reject(new Error('Could not export cropped image.'));
          },
          'image/jpeg',
          0.92
        );
      });

      const baseName = fileName.replace(/\.[^.]+$/, '') || 'product-image';
      const croppedFile = new File([blob], `${baseName}-cropped.jpg`, {
        type: 'image/jpeg',
      });
      onConfirm(croppedFile);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to crop this image due to browser security restrictions. Try uploading from your device.'
      );
    } finally {
      setProcessing(false);
    }
  };

  const metrics = computeFrameMetrics();
  const targetRatio = ASPECT_RATIO_VALUES[aspect];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Crop Product Image"
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
    >
      <div
        onClick={onCancel}
        aria-hidden="true"
        className="absolute inset-0 bg-[#1D0B3B]/75 backdrop-blur-sm"
      />

      <div className="relative z-10 w-full max-w-xl rounded-2xl bg-white border border-[#E0D7FE] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E0D7FE]">
          <div className="flex items-center gap-2">
            <Crop className="w-4 h-4 text-[#7B5CFA]" />
            <h3 className="font-serif text-lg font-bold text-[#1D0B3B]">
              Crop Image Manually
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close cropper"
            className="w-8 h-8 rounded-full bg-[#F6F3FF] text-[#1D0B3B] flex items-center justify-center hover:bg-[#1D0B3B] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Aspect Ratio Selector */}
        <div className="px-5 pt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {(['4:3', '1:1', '4:5'] as AspectPreset[]).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAspect(preset)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  aspect === preset
                    ? 'bg-[#3B1785] text-white border-[#3B1785]'
                    : 'bg-[#F6F3FF] text-[#1D0B3B] border-[#C6B8FF] hover:border-[#3B1785]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-[#1D0B3B]/65">
            Drag image to reposition · Use slider to zoom
          </p>
        </div>

        {/* Interactive Crop Stage */}
        <div
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative mx-5 my-3 h-[300px] sm:h-[360px] rounded-xl bg-[#1D0B3B] overflow-hidden select-none touch-none flex items-center justify-center cursor-grab active:cursor-grabbing"
        >
          <img
            ref={imgRef}
            src={src}
            alt="Crop preview"
            crossOrigin="anonymous"
            draggable={false}
            onLoad={(e) => {
              const target = e.currentTarget;
              setNaturalSize({ w: target.naturalWidth, h: target.naturalHeight });
            }}
            style={
              metrics
                ? {
                    width: `${metrics.drawW}px`,
                    height: `${metrics.drawH}px`,
                    transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
                  }
                : { maxWidth: '100%', maxHeight: '100%' }
            }
            className="pointer-events-none max-w-none max-h-none"
          />

          {/* Crop Frame Overlay with Rule-of-Thirds Grid */}
          {metrics && (
            <div
              aria-hidden="true"
              style={{
                width: `${metrics.frameW}px`,
                height: `${metrics.frameH}px`,
                boxShadow: '0 0 0 9999px rgba(29, 11, 59, 0.58)',
              }}
              className="pointer-events-none absolute border-2 border-white rounded-md"
            >
              <div className="w-full h-full grid grid-cols-3 grid-rows-3">
                {Array.from({ length: 9 }).map((_, idx) => (
                  <div key={idx} className="border border-white/25" />
                ))}
              </div>
            </div>
          )}

          {!naturalSize && (
            <span className="absolute text-xs text-white/80">
              Loading image… (aspect {targetRatio.toFixed(2)})
            </span>
          )}
        </div>

        {/* Zoom Controls */}
        <div className="px-5 pb-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleZoomChange(zoom - 0.15)}
            aria-label="Zoom out"
            className="w-8 h-8 rounded-lg border border-[#C6B8FF] bg-[#F6F3FF] text-[#1D0B3B] flex items-center justify-center hover:border-[#3B1785] cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            onChange={(e) => handleZoomChange(Number(e.target.value))}
            aria-label="Zoom level"
            className="flex-1 accent-[#3B1785] cursor-pointer"
          />
          <button
            type="button"
            onClick={() => handleZoomChange(zoom + 0.15)}
            aria-label="Zoom in"
            className="w-8 h-8 rounded-lg border border-[#C6B8FF] bg-[#F6F3FF] text-[#1D0B3B] flex items-center justify-center hover:border-[#3B1785] cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setOffset({ x: 0, y: 0 });
            }}
            aria-label="Reset crop"
            className="px-2.5 py-1.5 rounded-lg border border-[#C6B8FF] bg-white text-xs font-semibold text-[#1D0B3B] inline-flex items-center gap-1 hover:border-[#3B1785] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>

        {error && (
          <p className="px-5 pb-2 text-xs font-medium text-[#B91C1C]">{error}</p>
        )}

        {/* Footer Actions */}
        <div className="px-5 py-4 bg-[#F8F5FF] border-t border-[#E0D7FE] flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-[#C6B8FF] bg-white text-xs font-semibold text-[#1D0B3B] hover:bg-[#F6F3FF] cursor-pointer"
          >
            Cancel
          </button>
          <div className="flex items-center gap-2">
            {allowSkip && onSkip && (
              <button
                type="button"
                onClick={onSkip}
                disabled={processing}
                className="px-4 py-2 rounded-xl border border-[#C6B8FF] bg-white text-xs font-semibold text-[#3B1785] hover:border-[#3B1785] cursor-pointer disabled:opacity-50"
              >
                Use Original
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleApplyCrop()}
              disabled={processing || !naturalSize}
              className="px-5 py-2 rounded-xl bg-[#1D0B3B] text-white text-xs font-semibold hover:bg-[#3B1785] transition-colors cursor-pointer disabled:opacity-50"
            >
              {processing ? 'Cropping...' : 'Apply Crop & Upload'}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
