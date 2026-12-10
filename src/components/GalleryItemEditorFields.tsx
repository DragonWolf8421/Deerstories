import { useState, type ChangeEvent } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  ImagePlus,
  Upload,
} from 'lucide-react';
import type { GalleryItem, ServiceCategoryId } from '../data/studioData';

export const GALLERY_CATEGORY_OPTIONS: { id: ServiceCategoryId; label: string }[] = [
  { id: 'weddings', label: 'Weddings' },
  { id: 'wedding-eve', label: 'Wedding Eve' },
  { id: 'betrothal', label: 'Betrothal' },
  { id: 'baby-showers', label: 'Baby Showers' },
  { id: 'baby-shoots', label: 'Baby Shoots' },
  { id: 'editorial', label: 'Editorial' },
];

export const CROP_ALIGNMENT_OPTIONS = [
  { label: 'Top Focus', value: 'center top', shortLabel: 'Top' },
  { label: 'Center Focus', value: 'center center', shortLabel: 'Center' },
  { label: 'Bottom Focus', value: 'center bottom', shortLabel: 'Bottom' },
  { label: 'Left Focus', value: 'left center', shortLabel: 'Left' },
  { label: 'Right Focus', value: 'right center', shortLabel: 'Right' },
] as const;

export interface GalleryItemDraft {
  image: string;
  title: string;
  category: ServiceCategoryId;
  location: string;
  year: string;
  storyLead: string;
  objectPosition: string;
  camera: string;
  lens: string;
  exposure: string;
  iso: string;
}

export function formatExifExposure(exif?: GalleryItem['exif']): string {
  if (!exif) return '';
  if (exif.exposure?.trim()) return exif.exposure.trim();
  return [exif.aperture?.trim(), exif.shutter?.trim()].filter(Boolean).join(' · ');
}

export function galleryItemToDraft(item: GalleryItem): GalleryItemDraft {
  return {
    image: item.image,
    title: item.title,
    category: item.category,
    location: item.location,
    year: item.year,
    storyLead: item.storyLead ?? '',
    objectPosition: item.objectPosition || 'center top',
    camera: item.exif?.camera?.trim() ?? '',
    lens: item.exif?.lens?.trim() ?? '',
    exposure: formatExifExposure(item.exif),
    iso: item.exif?.iso?.trim() ?? '',
  };
}

export function createEmptyGalleryDraft(): GalleryItemDraft {
  return {
    image: '',
    title: '',
    category: 'weddings',
    location: 'Kochi, Kerala',
    year: String(new Date().getFullYear()),
    storyLead: '',
    objectPosition: 'center top',
    camera: '',
    lens: '',
    exposure: '',
    iso: '',
  };
}

export function buildExifFromDraft(draft: GalleryItemDraft): GalleryItem['exif'] {
  const camera = draft.camera.trim().slice(0, 60);
  const lens = draft.lens.trim().slice(0, 60);
  const exposure = draft.exposure.trim().slice(0, 60);
  const iso = draft.iso.trim().slice(0, 30);

  // Split combined exposure ("f/1.8 · 1/400s") into legacy aperture/shutter for backward compatibility
  const exposureParts = exposure
    ? exposure
        .split('·')
        .map((part) => part.trim())
        .filter(Boolean)
    : [];

  return {
    camera,
    lens,
    exposure,
    aperture: exposureParts[0] ?? '',
    shutter: exposureParts.slice(1).join(' · '),
    iso,
  };
}

interface GalleryItemEditorFieldsProps {
  mode: 'add' | 'edit';
  draft: GalleryItemDraft;
  isBusy: boolean;
  onChange: (next: GalleryItemDraft) => void;
  onUploadFile: (e: ChangeEvent<HTMLInputElement>) => void;
}

export function GalleryItemEditorFields({
  mode,
  draft,
  isBusy,
  onChange,
  onUploadFile,
}: GalleryItemEditorFieldsProps) {
  const hasAnyExif = Boolean(
    draft.camera.trim() || draft.lens.trim() || draft.exposure.trim() || draft.iso.trim()
  );
  const [exifOpen, setExifOpen] = useState(mode === 'edit' && hasAnyExif);
  const [previewMode, setPreviewMode] = useState<'card' | 'lightbox'>('card');

  const categoryLabel =
    GALLERY_CATEGORY_OPTIONS.find((opt) => opt.id === draft.category)?.label ?? 'Weddings';

  const isPresetAlignment = CROP_ALIGNMENT_OPTIONS.some(
    (opt) => opt.value === draft.objectPosition
  );

  const update = <K extends keyof GalleryItemDraft>(key: K, value: GalleryItemDraft[K]) => {
    onChange({ ...draft, [key]: value });
  };

  const clearExif = () => {
    onChange({
      ...draft,
      camera: '',
      lens: '',
      exposure: '',
      iso: '',
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left Column: Photo Upload, URL & Live Crop / Lightbox Preview */}
      <div className="lg:col-span-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-[#C7C4BC]">Live Preview</span>
          <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#070709] border border-white/10">
            <button
              type="button"
              onClick={() => setPreviewMode('card')}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                previewMode === 'card'
                  ? 'bg-[#D8B26E] text-[#070709]'
                  : 'text-[#9C9A93] hover:text-[#F5F4F0]'
              }`}
            >
              Gallery Card
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('lightbox')}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                previewMode === 'lightbox'
                  ? 'bg-[#D8B26E] text-[#070709]'
                  : 'text-[#9C9A93] hover:text-[#F5F4F0]'
              }`}
            >
              Lightbox
            </button>
          </div>
        </div>

        {previewMode === 'card' ? (
          <label className="group flex flex-col items-center justify-center aspect-[4/3] rounded-xl border border-dashed border-white/20 hover:border-[#D8B26E] bg-[#070709] overflow-hidden cursor-pointer transition-colors relative">
            {draft.image ? (
              <>
                <img
                  src={draft.image}
                  alt={draft.title || 'Preview'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-all duration-300"
                  style={{ objectPosition: draft.objectPosition || 'center top' }}
                />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-3 py-2.5 flex items-end justify-between gap-2">
                  <span className="font-serif text-sm text-[#F5F4F0] truncate">
                    {draft.title.trim() || 'Untitled Story'}
                  </span>
                  <span className="text-[10px] font-mono text-[#D8B26E] shrink-0">
                    {CROP_ALIGNMENT_OPTIONS.find((o) => o.value === draft.objectPosition)
                      ?.shortLabel ?? draft.objectPosition}
                  </span>
                </span>
              </>
            ) : (
              <div className="p-4 text-center">
                <ImagePlus className="w-6 h-6 text-[#D8B26E] mx-auto mb-2" />
                <p className="text-xs font-medium text-[#E5E3DC]">
                  {isBusy ? 'Uploading...' : 'Tap to Upload Photo'}
                </p>
                <p className="text-[11px] text-[#76746E] mt-1">JPG, PNG, WebP · Cloud Hosted</p>
              </div>
            )}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onUploadFile}
              disabled={isBusy}
              className="sr-only"
            />
          </label>
        ) : (
          <div className="rounded-xl border border-white/12 bg-[#0B0B0F] overflow-hidden">
            <div className="aspect-[16/10] bg-[#070709] overflow-hidden flex items-center justify-center">
              {draft.image ? (
                <img
                  src={draft.image}
                  alt={draft.title || 'Lightbox preview'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-all duration-300"
                  style={{ objectPosition: draft.objectPosition || 'center top' }}
                />
              ) : (
                <p className="text-xs text-[#66645F]">Upload or paste an image URL</p>
              )}
            </div>
            <div className="p-3.5 space-y-1.5 border-t border-white/[0.08]">
              <p className="text-[11px] text-[#9C9A93] truncate">
                <span className="text-[#D8B26E]">{categoryLabel}</span>
                {draft.location.trim() ? ` · ${draft.location.trim()}` : ''}
                {draft.year.trim() ? ` · ${draft.year.trim()}` : ''}
              </p>
              <p className="font-serif text-base text-[#F5F4F0] leading-snug line-clamp-1">
                {draft.title.trim() || 'Story Title Preview'}
              </p>
              {draft.storyLead.trim() && (
                <p className="text-[11px] text-[#B8B5AD] leading-relaxed line-clamp-2">
                  {draft.storyLead.trim()}
                </p>
              )}
              {hasAnyExif && (
                <p className="pt-1.5 border-t border-white/[0.06] font-mono text-[10px] text-[#9C9A93] truncate">
                  {[draft.camera, draft.lens, draft.exposure, draft.iso]
                    .map((v) => v.trim())
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-medium text-[#E5E3DC] bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 rounded-lg cursor-pointer transition-colors shrink-0">
            <Upload className="w-3.5 h-3.5 text-[#D8B26E]" />
            <span>
              {isBusy
                ? 'Uploading...'
                : mode === 'edit'
                  ? 'Upload Replacement'
                  : 'Upload File'}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onUploadFile}
              disabled={isBusy}
              className="sr-only"
            />
          </label>

          <input
            type="text"
            value={draft.image}
            onChange={(e) => update('image', e.target.value)}
            placeholder="Or paste https:// image URL"
            aria-label="Image URL"
            className="flex-1 min-w-[160px] min-h-[38px] px-3 py-1.5 text-xs rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] placeholder:text-[#66645F] focus:outline-none focus:border-[#D8B26E]"
          />
        </div>

        {/* Visual Alignment / Crop Focus Selector */}
        <div className="pt-1 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[#C7C4BC]">Image Alignment / Crop Focus</span>
            {!isPresetAlignment && draft.objectPosition && (
              <span className="text-[11px] font-mono text-[#9C9A93]">
                Custom ({draft.objectPosition})
              </span>
            )}
          </div>
          <div
            role="group"
            aria-label="Image alignment crop focus"
            className="grid grid-cols-5 gap-1.5"
          >
            {CROP_ALIGNMENT_OPTIONS.map((opt) => {
              const active = draft.objectPosition === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => update('objectPosition', opt.value)}
                  aria-pressed={active}
                  title={opt.label}
                  className={`min-h-[34px] px-1.5 py-1 text-[11px] font-medium rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#D8B26E] text-[#070709] border-[#D8B26E]'
                      : 'bg-[#070709] text-[#B8B5AD] border-white/10 hover:border-white/25 hover:text-[#F5F4F0]'
                  }`}
                >
                  {opt.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Column: Metadata, Story Caption & Optional EXIF Frame Details */}
      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-xs text-[#C7C4BC] mb-1.5">Story Title *</label>
          <input
            type="text"
            value={draft.title}
            onChange={(e) => update('title', e.target.value)}
            placeholder="e.g. Divya and Amal’s story in frames"
            className="w-full min-h-[42px] px-3.5 py-2 text-sm rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] placeholder:text-[#66645F] focus:outline-none focus:border-[#D8B26E]"
          />
        </div>

        <div>
          <label className="block text-xs text-[#C7C4BC] mb-1.5">Category</label>
          <select
            value={draft.category}
            onChange={(e) => update('category', e.target.value as ServiceCategoryId)}
            className="w-full min-h-[42px] px-3.5 py-2 text-sm rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
          >
            {GALLERY_CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id} className="bg-[#0D0D11]">
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs text-[#C7C4BC] mb-1.5">Location &amp; Year</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={draft.location}
              onChange={(e) => update('location', e.target.value)}
              placeholder="Kottayam, Kerala"
              aria-label="Location"
              className="flex-1 min-w-0 min-h-[42px] px-3 py-2 text-sm rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] placeholder:text-[#66645F] focus:outline-none focus:border-[#D8B26E]"
            />
            <input
              type="text"
              value={draft.year}
              onChange={(e) => update('year', e.target.value)}
              placeholder="2026"
              aria-label="Year"
              className="w-20 shrink-0 min-h-[42px] px-2.5 py-2 text-sm font-mono text-center rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] placeholder:text-[#66645F] focus:outline-none focus:border-[#D8B26E]"
            />
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs text-[#C7C4BC] mb-1.5">
            Short Caption / Story Description
          </label>
          <textarea
            rows={3}
            value={draft.storyLead}
            onChange={(e) => update('storyLead', e.target.value)}
            placeholder="Write a brief story note shown inside the public lightbox modal..."
            className="w-full px-3.5 py-2.5 text-sm leading-relaxed rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] placeholder:text-[#66645F] focus:outline-none focus:border-[#D8B26E]"
          />
        </div>

        {/* Collapsible Optional EXIF / Frame Details */}
        <div className="sm:col-span-2 rounded-xl border border-white/[0.08] bg-[#0B0B10] overflow-hidden">
          <button
            type="button"
            onClick={() => setExifOpen((prev) => !prev)}
            aria-expanded={exifOpen}
            className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 text-xs font-medium text-[#E5E3DC]">
              <Camera className="w-3.5 h-3.5 text-[#D8B26E]" />
              <span>Frame Details (Optional EXIF / Gear Info)</span>
              {hasAnyExif && (
                <span className="text-[11px] font-normal text-[#D8B26E]">· Filled</span>
              )}
            </span>
            {exifOpen ? (
              <ChevronUp className="w-4 h-4 text-[#9C9A93]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#9C9A93]" />
            )}
          </button>

          {exifOpen && (
            <div className="px-3.5 pb-3.5 pt-2 border-t border-white/[0.06] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] text-[#9C9A93]">
                  Leave any field empty to hide it in the public lightbox modal.
                </p>
                {hasAnyExif && (
                  <button
                    type="button"
                    onClick={clearExif}
                    className="text-[11px] text-[#E6A0A0] hover:text-[#F4BABA] transition-colors cursor-pointer shrink-0"
                  >
                    Clear All
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#9C9A93] mb-1">Camera</label>
                  <input
                    type="text"
                    value={draft.camera}
                    onChange={(e) => update('camera', e.target.value)}
                    placeholder="e.g. Sony A1"
                    className="w-full min-h-[38px] px-3 py-1.5 text-xs font-mono rounded-lg bg-[#070709] border border-white/10 text-[#F5F4F0] placeholder:text-[#5C5A55] focus:outline-none focus:border-[#D8B26E]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-[#9C9A93] mb-1">Optics</label>
                  <input
                    type="text"
                    value={draft.lens}
                    onChange={(e) => update('lens', e.target.value)}
                    placeholder="e.g. 35mm f/1.4 GM"
                    className="w-full min-h-[38px] px-3 py-1.5 text-xs font-mono rounded-lg bg-[#070709] border border-white/10 text-[#F5F4F0] placeholder:text-[#5C5A55] focus:outline-none focus:border-[#D8B26E]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-[#9C9A93] mb-1">Exposure</label>
                  <input
                    type="text"
                    value={draft.exposure}
                    onChange={(e) => update('exposure', e.target.value)}
                    placeholder="e.g. f/1.8 · 1/400s"
                    className="w-full min-h-[38px] px-3 py-1.5 text-xs font-mono rounded-lg bg-[#070709] border border-white/10 text-[#F5F4F0] placeholder:text-[#5C5A55] focus:outline-none focus:border-[#D8B26E]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-[#9C9A93] mb-1">Sensitivity</label>
                  <input
                    type="text"
                    value={draft.iso}
                    onChange={(e) => update('iso', e.target.value)}
                    placeholder="e.g. ISO 250"
                    className="w-full min-h-[38px] px-3 py-1.5 text-xs font-mono rounded-lg bg-[#070709] border border-white/10 text-[#F5F4F0] placeholder:text-[#5C5A55] focus:outline-none focus:border-[#D8B26E]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
