import type { TicketAttachment } from '@/types/ticket';

export default function ImageLightbox({
  image,
  onClose,
}: {
  image: TicketAttachment | null;
  onClose: () => void;
}) {
  if (!image?.url) return null;

  return (
    <div
      className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[70] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 p-2 rounded-full bg-app-surface-2 hover:bg-app-surface-3 text-app transition-colors"
        aria-label="Close image preview"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
      <div
        className="max-w-5xl w-full max-h-[90dvh] flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image.url}
          alt={image.fileName || 'Ticket attachment'}
          className="max-h-[80dvh] w-auto max-w-full object-contain rounded-lg shadow-2xl"
        />
        {image.fileName && (
          <p className="mt-3 text-sm text-app-soft text-center break-all px-4">{image.fileName}</p>
        )}
      </div>
    </div>
  );
}
