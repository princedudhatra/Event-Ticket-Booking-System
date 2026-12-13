import { useEffect, useRef, useState } from 'react';
import { Cancel01Icon, Delete02Icon, ImageAdd02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { motion } from 'motion/react';
import { EVENT_CATEGORIES } from '../../constants';
import { getEventImage } from '../../utils/eventImages';
import { toLocalDateTimeInput } from '../../utils/formatters';
import CustomSelect from '../common/CustomSelect';
import StatusBanner from '../common/StatusBanner';

const EASE_OUT = [0.23, 1, 0.32, 1];

export default function EventFormModal({ initialEvent, onClose, onSave }) {
  const isEditing = Boolean(initialEvent);
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    eventCode: initialEvent?.eventCode || '',
    name: initialEvent?.name || '',
    description: initialEvent?.description || '',
    venue: initialEvent?.venue || '',
    category: initialEvent?.category || 'concert',
    dateTime: initialEvent ? toLocalDateTimeInput(initialEvent.dateTime) : '',
    ticketPrice: initialEvent?.ticketPrice ?? '',
    seatsAvailable: initialEvent?.seatsAvailable ?? '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [removeImage, setRemoveImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, submitting]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setRemoveImage(false);
  };

  const handleDeleteImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl('');
    setRemoveImage(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const hasCustomImage =
    Boolean(imageFile) || (Boolean(initialEvent?.imageUrl) && !removeImage);

  const displayImageSrc = previewUrl
    ? previewUrl
    : removeImage
      ? getEventImage({ ...initialEvent, imageUrl: '' })
      : initialEvent
        ? getEventImage(initialEvent)
        : getEventImage({ category: form.category });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await onSave({
        eventCode: form.eventCode.trim().toUpperCase(),
        name: form.name.trim(),
        description: form.description.trim(),
        venue: form.venue.trim(),
        category: form.category,
        dateTime: new Date(form.dateTime).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        seatsAvailable: Number(form.seatsAvailable),
        ...(imageFile ? { imageFile } : {}),
        ...(removeImage && !imageFile ? { removeImage: true } : {}),
      });
    } catch (err) {
      setError(err.message || 'Could not save event');
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-form-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-white/50 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.2, ease: EASE_OUT }}
        className="no-scrollbar max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-[var(--surface)] p-7 ring-1 ring-black/10 shadow-[0_24px_60px_-12px_rgba(24,24,27,0.2)] sm:p-8"
      >
        <div className="flex items-center justify-between">
          <h2 id="event-form-title" className="text-2xl font-normal text-zinc-950">
            {isEditing ? 'Edit Event' : 'Create New Event'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="btn-tactile rounded-lg p-1.5 text-zinc-600 transition-colors duration-150 hover:bg-zinc-100 hover:text-zinc-950"
          >
            <HugeiconsIcon icon={Cancel01Icon} size={18} strokeWidth={1.8} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && <StatusBanner type="error" message={error} onClose={() => setError('')} />}

          {/* Event Title Image Upload / Edit / Delete */}
          <div className="rounded-2xl bg-zinc-50 p-4 ring-1 ring-zinc-200/80">
            <span className="block text-[15px] font-normal text-zinc-900">
              Event Cover Image
            </span>
            <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="h-24 w-36 shrink-0 overflow-hidden rounded-xl bg-zinc-100 ring-1 ring-black/10">
                <img
                  src={displayImageSrc}
                  alt={form.name || 'Event preview'}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col gap-2.5">
                <p className="text-sm font-normal text-zinc-700">
                  {imageFile
                    ? `Selected: ${imageFile.name}`
                    : removeImage
                      ? 'Uploaded image will be removed when saved.'
                      : hasCustomImage
                        ? 'Using uploaded image from event-title-images.'
                        : 'Upload a custom JPG, PNG, or WEBP image (max 5 MB).'}
                </p>

                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    ref={fileInputRef}
                    id="event-image-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                    onChange={handleImagePick}
                    className="sr-only"
                  />
                  <label
                    htmlFor="event-image-upload"
                    className="btn-tactile inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full bg-zinc-900 px-4 py-2 text-[14.5px] font-normal text-white hover:bg-zinc-800"
                  >
                    <HugeiconsIcon icon={ImageAdd02Icon} size={16} strokeWidth={1.7} />
                    <span>{hasCustomImage ? 'Change Image' : 'Upload Image'}</span>
                  </label>

                  {hasCustomImage && (
                    <button
                      type="button"
                      onClick={handleDeleteImage}
                      className="btn-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-red-200 bg-white px-4 py-2 text-[14.5px] font-normal text-red-600 hover:bg-red-50"
                    >
                      <HugeiconsIcon icon={Delete02Icon} size={16} strokeWidth={1.7} />
                      <span>Delete Image</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="event-code" className="block text-[15px] font-normal text-zinc-900">
                Event Code
              </label>
              <input
                id="event-code"
                required
                value={form.eventCode}
                onChange={handleChange('eventCode')}
                placeholder="CONF-2026"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 font-mono text-[15px] font-normal text-zinc-950 focus:border-zinc-900 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="event-category"
                className="block text-[15px] font-normal text-zinc-900"
              >
                Category
              </label>
              <CustomSelect
                id="event-category"
                ariaLabel="Category"
                value={form.category}
                onChange={(value) => setForm((prev) => ({ ...prev, category: value }))}
                options={EVENT_CATEGORIES}
                className="mt-1.5"
              />
            </div>
          </div>

          <div>
            <label htmlFor="event-name" className="block text-[15px] font-normal text-zinc-900">
              Event Name
            </label>
            <input
              id="event-name"
              required
              value={form.name}
              onChange={handleChange('name')}
              placeholder="Global AI & Cloud Summit"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-[15px] font-normal text-zinc-950 focus:border-zinc-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="event-description"
              className="block text-[15px] font-normal text-zinc-900"
            >
              Description
            </label>
            <textarea
              id="event-description"
              rows={4}
              value={form.description}
              onChange={handleChange('description')}
              placeholder="Short summary of highlights, speakers, or stage experience..."
              className="mt-1.5 w-full resize-none rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-[15px] font-normal text-zinc-950 focus:border-zinc-900 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="event-venue" className="block text-[15px] font-normal text-zinc-900">
              Venue
            </label>
            <input
              id="event-venue"
              required
              value={form.venue}
              onChange={handleChange('venue')}
              placeholder="Grand Convention Center"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-[15px] font-normal text-zinc-950 focus:border-zinc-900 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="event-price" className="block text-[15px] font-normal text-zinc-900">
                Ticket Price ($)
              </label>
              <input
                id="event-price"
                type="number"
                min="0"
                step="0.01"
                required
                value={form.ticketPrice}
                onChange={handleChange('ticketPrice')}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-[15px] font-normal tabular-nums text-zinc-950 focus:border-zinc-900 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="event-seats" className="block text-[15px] font-normal text-zinc-900">
                Seats Available
              </label>
              <input
                id="event-seats"
                type="number"
                min="0"
                step="1"
                required
                value={form.seatsAvailable}
                onChange={handleChange('seatsAvailable')}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-[15px] font-normal tabular-nums text-zinc-950 focus:border-zinc-900 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="event-datetime"
                className="block text-[15px] font-normal text-zinc-900"
              >
                Date &amp; Time
              </label>
              <input
                id="event-datetime"
                type="datetime-local"
                required
                value={form.dateTime}
                onChange={handleChange('dateTime')}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-[15px] font-normal text-zinc-950 focus:border-zinc-900 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="btn-tactile min-h-[44px] rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-[15px] font-normal text-zinc-900 hover:bg-zinc-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-tactile min-h-[44px] rounded-full bg-zinc-900 px-6 py-2.5 text-[15px] font-normal text-white transition-colors hover:bg-zinc-800 disabled:opacity-60"
            >
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Event'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
