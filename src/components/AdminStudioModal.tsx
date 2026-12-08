import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  ImagePlus,
  Lock,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { GalleryItem, ServiceCategoryId } from '../data/studioData';
import {
  compressImageFile,
  DEFAULT_ADMIN_PIN,
  downloadStudioConfigJson,
  getStoredAdminPin,
  setStoredAdminPin,
  type StudioContent,
} from '../lib/studioStore';

interface AdminStudioModalProps {
  open: boolean;
  onClose: () => void;
  content: StudioContent;
  hasLocalChanges: boolean;
  onUpdateContent: (next: StudioContent) => Promise<void>;
  onResetDefaults: () => Promise<void>;
}

type AdminTab = 'hero' | 'services' | 'gallery' | 'publish';

const CATEGORY_OPTIONS: { id: ServiceCategoryId; label: string }[] = [
  { id: 'weddings', label: 'Weddings' },
  { id: 'betrothal', label: 'Betrothal' },
  { id: 'wedding-eve', label: 'Wedding Eve' },
  { id: 'baby-showers', label: 'Baby Showers' },
  { id: 'baby-shoots', label: 'Baby Shoots' },
  { id: 'editorial', label: 'Editorial' },
];

const FOCAL_OPTIONS = [
  { label: 'Top Focus', value: 'center 18%' },
  { label: 'Upper Center', value: 'center 30%' },
  { label: 'Center', value: 'center center' },
  { label: 'Lower Focus', value: 'center 75%' },
];

export function AdminStudioModal({
  open,
  onClose,
  content,
  hasLocalChanges,
  onUpdateContent,
  onResetDefaults,
}: AdminStudioModalProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('gallery');
  const [selectedServiceId, setSelectedServiceId] = useState<ServiceCategoryId>('weddings');
  const [statusMessage, setStatusMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Add new gallery item form state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<ServiceCategoryId>('weddings');
  const [newLocation, setNewLocation] = useState('Kochi, Kerala');
  const [newYear, setNewYear] = useState(String(new Date().getFullYear()));
  const [newStory, setNewStory] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newObjectPos, setNewObjectPos] = useState('center 25%');

  // PIN change state
  const [newPinValue, setNewPinValue] = useState('');

  const importInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? '' : prev));
    }, 3200);
  };

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    const expectedPin = getStoredAdminPin();
    if (pinInput.trim() === expectedPin) {
      setUnlocked(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('Incorrect passcode. Default passcode is 2026 unless you changed it.');
    }
  };

  const handleHeroFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessing(true);
    try {
      const dataUrl = await compressImageFile(file);
      await onUpdateContent({
        ...content,
        hero: { ...content.hero, image: dataUrl },
      });
      flashStatus('Hero image updated.');
    } catch (err) {
      flashStatus(err instanceof Error ? err.message : 'Failed to load image.');
    } finally {
      setIsProcessing(false);
      e.target.value = '';
    }
  };

  const handleServiceFileUpload = async (
    serviceId: ServiceCategoryId,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessing(true);
    try {
      const dataUrl = await compressImageFile(file);
      const nextServices = content.services.map((s) =>
        s.id === serviceId ? { ...s, image: dataUrl } : s
      );
      await onUpdateContent({ ...content, services: nextServices });
      flashStatus('Service cover photo updated.');
    } catch (err) {
      flashStatus(err instanceof Error ? err.message : 'Failed to load image.');
    } finally {
      setIsProcessing(false);
      e.target.value = '';
    }
  };

  const handleNewGalleryFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessing(true);
    try {
      const dataUrl = await compressImageFile(file);
      setNewImageUrl(dataUrl);
      flashStatus('Photo ready—add a title and click Add to Gallery.');
    } catch (err) {
      flashStatus(err instanceof Error ? err.message : 'Failed to process image.');
    } finally {
      setIsProcessing(false);
      e.target.value = '';
    }
  };

  const handleAddGalleryItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newImageUrl.trim()) {
      flashStatus('Please upload a photo (or paste an image URL) and enter a title.');
      return;
    }

    const catLabel =
      CATEGORY_OPTIONS.find((c) => c.id === newCategory)?.label ?? 'Weddings';

    const newItem: GalleryItem = {
      id: `story-${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      categoryLabel: catLabel,
      location: newLocation.trim() || 'Kerala',
      year: newYear.trim() || String(new Date().getFullYear()),
      storyLead:
        newStory.trim() ||
        'Captured by Deer Stories across Kerala with candid, traditional, and cinematic craft.',
      image: newImageUrl.trim(),
      imageAlt: `${newTitle.trim()} — ${catLabel} by Deer Stories`,
      objectPosition: newObjectPos,
      spanClass: 'lg:col-span-6',
      aspectClass: 'aspect-[4/3]',
      exif: {
        camera: 'Sony A1',
        lens: '35mm f/1.4 GM',
        aperture: 'f/1.8',
        shutter: '1/400s',
        iso: 'ISO 250',
      },
    };

    await onUpdateContent({
      ...content,
      gallery: [newItem, ...content.gallery],
    });

    setNewTitle('');
    setNewStory('');
    setNewImageUrl('');
    flashStatus('New photo added to the live gallery.');
  };

  const handleReplaceGalleryPhoto = async (itemId: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessing(true);
    try {
      const dataUrl = await compressImageFile(file);
      const nextGallery = content.gallery.map((item) =>
        item.id === itemId ? { ...item, image: dataUrl } : item
      );
      await onUpdateContent({ ...content, gallery: nextGallery });
      flashStatus('Gallery photo replaced.');
    } catch (err) {
      flashStatus(err instanceof Error ? err.message : 'Failed to replace photo.');
    } finally {
      setIsProcessing(false);
      e.target.value = '';
    }
  };

  const handleMoveGalleryItem = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= content.gallery.length) return;
    const next = [...content.gallery];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    await onUpdateContent({ ...content, gallery: next });
  };

  const handleDeleteGalleryItem = async (itemId: string) => {
    if (content.gallery.length <= 1) {
      flashStatus('Keep at least one photograph in the gallery.');
      return;
    }
    const next = content.gallery.filter((item) => item.id !== itemId);
    await onUpdateContent({ ...content, gallery: next });
    flashStatus('Photograph removed from gallery.');
  };

  const handleImportJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as StudioContent;
      if (!parsed.hero || !Array.isArray(parsed.services) || !Array.isArray(parsed.gallery)) {
        throw new Error('Invalid studio-content.json file.');
      }
      await onUpdateContent(parsed);
      flashStatus('Imported studio-content.json successfully.');
    } catch (err) {
      flashStatus(err instanceof Error ? err.message : 'Failed to import JSON.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveNewPin = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newPinValue.trim();
    if (cleaned.length < 4) {
      flashStatus('Passcode should be at least 4 characters.');
      return;
    }
    setStoredAdminPin(cleaned);
    setNewPinValue('');
    flashStatus('Studio Admin passcode updated for this browser.');
  };

  const activeService =
    content.services.find((s) => s.id === selectedServiceId) ?? content.services[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Deer Stories Admin Studio"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[92vh] bg-[#0C0C10] border border-white/15 rounded-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="px-5 sm:px-7 py-4 border-b border-white/[0.08] flex items-center justify-between gap-4 bg-[#101015]">
          <div>
            <p className="text-xs text-[#D8B26E] font-medium">Deer Stories · Media Manager</p>
            <h2 className="font-serif text-2xl text-[#F5F4F0] leading-tight">Studio Admin</h2>
          </div>

          <div className="flex items-center gap-3">
            {statusMessage && (
              <span className="hidden sm:inline text-xs text-[#D8B26E]">{statusMessage}</span>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Studio Admin"
              className="w-10 h-10 rounded-lg border border-white/15 text-[#E5E3DC] hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        {!unlocked ? (
          <div className="p-6 sm:p-12 flex flex-col items-center justify-center text-center flex-1">
            <div className="w-12 h-12 rounded-full bg-[#15151B] border border-white/10 flex items-center justify-center text-[#D8B26E] mb-5">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-3xl text-[#F5F4F0]">Owner Access</h3>
            <p className="mt-2 text-sm text-[#9C9A93] max-w-md leading-relaxed">
              Enter your Studio Admin passcode to upload, swap, reorder, or publish photos across
              your Hero, Services, and Gallery.
            </p>
            <p className="mt-2 text-xs text-[#76746E]">
              Initial passcode:{' '}
              <span className="font-mono text-[#D8B26E]">{DEFAULT_ADMIN_PIN}</span>
            </p>

            <form onSubmit={handleUnlock} className="mt-6 w-full max-w-xs space-y-3">
              <input
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter passcode"
                autoFocus
                className="w-full min-h-[44px] px-4 py-2.5 text-center font-mono tracking-widest rounded-lg bg-[#070709] border border-white/15 text-[#F5F4F0] placeholder:tracking-normal placeholder:font-sans placeholder:text-[#66645F] focus:outline-none focus:border-[#D8B26E]"
              />
              {pinError && <p className="text-xs text-[#F4A6A6]">{pinError}</p>}
              <button
                type="submit"
                className="w-full min-h-[44px] px-5 py-2.5 text-sm font-semibold text-[#070709] bg-[#D8B26E] hover:bg-[#E4C284] rounded-lg transition-colors cursor-pointer"
              >
                Unlock Studio Admin
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="px-5 sm:px-7 py-3 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 bg-[#0E0E13]">
              <div
                role="tablist"
                aria-label="Admin sections"
                className="flex flex-wrap items-center gap-1 p-1 bg-[#070709] border border-white/[0.08] rounded-xl"
              >
                {(
                  [
                    { id: 'gallery', label: `Gallery (${content.gallery.length})` },
                    { id: 'services', label: 'Services (6)' },
                    { id: 'hero', label: 'Hero Banner' },
                    { id: 'publish', label: 'Publish Live' },
                  ] as { id: AdminTab; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[38px] px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-[#D8B26E] text-[#070709]'
                        : 'text-[#B8B5AD] hover:text-[#F5F4F0]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {hasLocalChanges && (
                <button
                  type="button"
                  onClick={() => downloadStudioConfigJson(content)}
                  className="inline-flex items-center gap-2 min-h-[38px] px-4 py-1.5 text-xs font-semibold text-[#070709] bg-[#D8B26E] hover:bg-[#E4C284] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Live JSON</span>
                </button>
              )}
            </div>

            {statusMessage && (
              <div className="sm:hidden px-5 py-2 bg-[#161510] border-b border-[#D8B26E]/30 text-xs text-[#D8B26E]">
                {statusMessage}
              </div>
            )}

            {/* Scrollable Workspace */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-8">
              {/* TAB 1: GALLERY MANAGER */}
              {activeTab === 'gallery' && (
                <div className="space-y-8">
                  {/* Add New Photograph Card */}
                  <form
                    onSubmit={handleAddGalleryItem}
                    className="p-5 sm:p-6 rounded-xl bg-[#111116] border border-white/[0.09] space-y-5"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h3 className="font-serif text-2xl text-[#F5F4F0]">Add New Photograph</h3>
                        <p className="text-xs text-[#9C9A93] mt-0.5">
                          Upload straight from your phone/computer or paste a hosted image link.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                      {/* Upload / Preview Column */}
                      <div className="md:col-span-4 space-y-3">
                        <label className="group flex flex-col items-center justify-center aspect-[4/3] rounded-xl border border-dashed border-white/20 hover:border-[#D8B26E] bg-[#070709] overflow-hidden cursor-pointer transition-colors relative">
                          {newImageUrl ? (
                            <img
                              src={newImageUrl}
                              alt="New upload preview"
                              className="w-full h-full object-cover"
                              style={{ objectPosition: newObjectPos }}
                            />
                          ) : (
                            <div className="p-4 text-center">
                              <ImagePlus className="w-6 h-6 text-[#D8B26E] mx-auto mb-2" />
                              <p className="text-xs font-medium text-[#E5E3DC]">
                                {isProcessing ? 'Optimizing photo...' : 'Click to Upload Photo'}
                              </p>
                              <p className="text-[11px] text-[#76746E] mt-1">
                                JPG, PNG, WebP · Auto-optimized
                              </p>
                            </div>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleNewGalleryFile}
                            className="sr-only"
                          />
                        </label>

                        <input
                          type="url"
                          value={newImageUrl.startsWith('data:') ? '' : newImageUrl}
                          onChange={(e) => setNewImageUrl(e.target.value)}
                          placeholder="Or paste image URL (https://...)"
                          className="w-full min-h-[40px] px-3 py-2 text-xs rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] placeholder:text-[#66645F] focus:outline-none focus:border-[#D8B26E]"
                        />
                      </div>

                      {/* Metadata Fields Column */}
                      <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                          <label className="block text-xs text-[#C7C4BC] mb-1.5">
                            Story Title *
                          </label>
                          <input
                            type="text"
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                            placeholder="e.g. Meera & Rahul — Backwater Betrothal"
                            className="w-full min-h-[42px] px-3.5 py-2 text-sm rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] placeholder:text-[#66645F] focus:outline-none focus:border-[#D8B26E]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-[#C7C4BC] mb-1.5">Category</label>
                          <select
                            value={newCategory}
                            onChange={(e) => setNewCategory(e.target.value as ServiceCategoryId)}
                            className="w-full min-h-[42px] px-3.5 py-2 text-sm rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                          >
                            {CATEGORY_OPTIONS.map((opt) => (
                              <option key={opt.id} value={opt.id} className="bg-[#0D0D11]">
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs text-[#C7C4BC] mb-1.5">
                            Location &amp; Year
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={newLocation}
                              onChange={(e) => setNewLocation(e.target.value)}
                              placeholder="Kochi, Kerala"
                              className="flex-1 min-h-[42px] px-3 py-2 text-sm rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                            />
                            <input
                              type="text"
                              value={newYear}
                              onChange={(e) => setNewYear(e.target.value)}
                              className="w-20 min-h-[42px] px-2.5 py-2 text-sm font-mono text-center rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs text-[#C7C4BC] mb-1.5">
                            Photo Crop Focus
                          </label>
                          <select
                            value={newObjectPos}
                            onChange={(e) => setNewObjectPos(e.target.value)}
                            className="w-full min-h-[42px] px-3.5 py-2 text-sm rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                          >
                            {FOCAL_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value} className="bg-[#0D0D11]">
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs text-[#C7C4BC] mb-1.5">
                            Short Caption (Optional)
                          </label>
                          <input
                            type="text"
                            value={newStory}
                            onChange={(e) => setNewStory(e.target.value)}
                            placeholder="Captured at golden hour..."
                            className="w-full min-h-[42px] px-3.5 py-2 text-sm rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] placeholder:text-[#66645F] focus:outline-none focus:border-[#D8B26E]"
                          />
                        </div>

                        <div className="sm:col-span-2 pt-1">
                          <button
                            type="submit"
                            disabled={isProcessing}
                            className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 text-sm font-semibold text-[#070709] bg-[#D8B26E] hover:bg-[#E4C284] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Add Photo to Gallery</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>

                  {/* Existing Gallery List */}
                  <div className="space-y-3">
                    <h3 className="font-serif text-2xl text-[#F5F4F0]">
                      Current Gallery ({content.gallery.length})
                    </h3>
                    <div className="divide-y divide-white/[0.08] border border-white/[0.08] rounded-xl overflow-hidden bg-[#101015]">
                      {content.gallery.map((item, idx) => (
                        <div
                          key={item.id}
                          className="p-4 flex flex-col sm:flex-row sm:items-center gap-4"
                        >
                          <img
                            src={item.image}
                            alt={item.imageAlt}
                            className="w-full sm:w-28 h-20 object-cover rounded-lg border border-white/10 shrink-0"
                            style={{ objectPosition: item.objectPosition ?? 'center center' }}
                          />

                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-[#D8B26E]">
                              {item.categoryLabel} · {item.location} · {item.year}
                            </p>
                            <input
                              type="text"
                              value={item.title}
                              onChange={(e) => {
                                const nextGallery = content.gallery.map((g) =>
                                  g.id === item.id ? { ...g, title: e.target.value } : g
                                );
                                void onUpdateContent({ ...content, gallery: nextGallery });
                              }}
                              aria-label="Edit photo title"
                              className="mt-1 w-full bg-transparent text-base font-serif text-[#F5F4F0] border-b border-transparent hover:border-white/20 focus:border-[#D8B26E] focus:outline-none py-0.5"
                            />
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <label className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-medium text-[#E5E3DC] bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 rounded-lg cursor-pointer transition-colors">
                              <Upload className="w-3.5 h-3.5" />
                              <span>Replace</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleReplaceGalleryPhoto(item.id, e)}
                                className="sr-only"
                              />
                            </label>

                            <button
                              type="button"
                              onClick={() => handleMoveGalleryItem(idx, -1)}
                              disabled={idx === 0}
                              aria-label="Move photo up"
                              className="w-9 h-9 rounded-lg border border-white/10 text-[#C7C4BC] hover:text-[#F5F4F0] hover:bg-white/5 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                            >
                              <ArrowUp className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleMoveGalleryItem(idx, 1)}
                              disabled={idx === content.gallery.length - 1}
                              aria-label="Move photo down"
                              className="w-9 h-9 rounded-lg border border-white/10 text-[#C7C4BC] hover:text-[#F5F4F0] hover:bg-white/5 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                            >
                              <ArrowDown className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteGalleryItem(item.id)}
                              aria-label="Delete photograph"
                              className="w-9 h-9 rounded-lg border border-white/10 text-[#E6A0A0] hover:bg-[#3A1919] flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: SERVICES COVER PHOTOS & TEXT */}
              {activeTab === 'services' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-4 space-y-2">
                    {content.services.map((service) => (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => setSelectedServiceId(service.id)}
                        className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-center gap-3 cursor-pointer ${
                          selectedServiceId === service.id
                            ? 'bg-[#16161C] border-[#D8B26E]'
                            : 'bg-[#101015] border-white/[0.08] hover:border-white/20'
                        }`}
                      >
                        <img
                          src={service.image}
                          alt={service.shortLabel}
                          className="w-12 h-10 rounded-md object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-mono text-[11px] text-[#9C9A93]">{service.index}.</p>
                          <p className="text-sm font-medium text-[#F5F4F0] truncate">
                            {service.title}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="lg:col-span-8 p-5 sm:p-6 rounded-xl bg-[#111116] border border-white/[0.09] space-y-5">
                    <div className="aspect-[16/9] rounded-xl overflow-hidden bg-[#070709] border border-white/10">
                      <img
                        src={activeService.image}
                        alt={activeService.imageAlt}
                        className="w-full h-full object-cover"
                        style={{ objectPosition: activeService.objectPosition ?? 'center center' }}
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold text-[#070709] bg-[#D8B26E] hover:bg-[#E4C284] rounded-lg cursor-pointer transition-colors">
                        <Upload className="w-4 h-4" />
                        <span>Upload New Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleServiceFileUpload(activeService.id, e)}
                          className="sr-only"
                        />
                      </label>

                      <select
                        value={activeService.objectPosition ?? 'center center'}
                        onChange={(e) => {
                          const nextServices = content.services.map((s) =>
                            s.id === activeService.id
                              ? { ...s, objectPosition: e.target.value }
                              : s
                          );
                          void onUpdateContent({ ...content, services: nextServices });
                        }}
                        aria-label="Service photo framing"
                        className="min-h-[42px] px-3.5 py-2 text-xs sm:text-sm rounded-lg bg-[#070709] border border-white/15 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                      >
                        {FOCAL_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value} className="bg-[#0D0D11]">
                            Framing: {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs text-[#C7C4BC] mb-1.5">
                          Or Paste Direct Image URL
                        </label>
                        <input
                          type="url"
                          value={activeService.image.startsWith('data:') ? '' : activeService.image}
                          onChange={(e) => {
                            const nextServices = content.services.map((s) =>
                              s.id === activeService.id ? { ...s, image: e.target.value } : s
                            );
                            void onUpdateContent({ ...content, services: nextServices });
                          }}
                          placeholder="https://..."
                          className="w-full min-h-[42px] px-3.5 py-2 text-sm rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-[#C7C4BC] mb-1.5">
                          Service Tagline
                        </label>
                        <input
                          type="text"
                          value={activeService.tagline}
                          onChange={(e) => {
                            const nextServices = content.services.map((s) =>
                              s.id === activeService.id ? { ...s, tagline: e.target.value } : s
                            );
                            void onUpdateContent({ ...content, services: nextServices });
                          }}
                          className="w-full min-h-[42px] px-3.5 py-2 text-sm rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-[#C7C4BC] mb-1.5">Description</label>
                        <textarea
                          rows={3}
                          value={activeService.description}
                          onChange={(e) => {
                            const nextServices = content.services.map((s) =>
                              s.id === activeService.id
                                ? { ...s, description: e.target.value }
                                : s
                            );
                            void onUpdateContent({ ...content, services: nextServices });
                          }}
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: HERO BANNER */}
              {activeTab === 'hero' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-6 space-y-4">
                    <div className="aspect-[4/3] rounded-xl overflow-hidden border border-white/10 bg-[#070709]">
                      <img
                        src={content.hero.image}
                        alt={content.hero.imageAlt}
                        className="w-full h-full object-cover"
                        style={{ objectPosition: content.hero.objectPosition }}
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 text-sm font-semibold text-[#070709] bg-[#D8B26E] hover:bg-[#E4C284] rounded-lg cursor-pointer transition-colors">
                        <Upload className="w-4 h-4" />
                        <span>Upload Hero Photograph</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleHeroFileUpload}
                          className="sr-only"
                        />
                      </label>
                      <select
                        value={content.hero.objectPosition}
                        onChange={(e) =>
                          void onUpdateContent({
                            ...content,
                            hero: { ...content.hero, objectPosition: e.target.value },
                          })
                        }
                        aria-label="Hero focal point"
                        className="min-h-[42px] px-3.5 py-2 text-sm rounded-lg bg-[#070709] border border-white/15 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                      >
                        {FOCAL_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value} className="bg-[#0D0D11]">
                            Framing: {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="lg:col-span-6 p-5 sm:p-6 rounded-xl bg-[#111116] border border-white/[0.09] space-y-4">
                    <div>
                      <label className="block text-xs text-[#C7C4BC] mb-1.5">
                        Featured Caption Label
                      </label>
                      <input
                        type="text"
                        value={content.hero.featuredLabel}
                        onChange={(e) =>
                          void onUpdateContent({
                            ...content,
                            hero: { ...content.hero, featuredLabel: e.target.value },
                          })
                        }
                        className="w-full min-h-[42px] px-3.5 py-2 text-sm rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-[#C7C4BC] mb-1.5">
                        Featured Story Title
                      </label>
                      <input
                        type="text"
                        value={content.hero.featuredTitle}
                        onChange={(e) =>
                          void onUpdateContent({
                            ...content,
                            hero: { ...content.hero, featuredTitle: e.target.value },
                          })
                        }
                        className="w-full min-h-[42px] px-3.5 py-2 text-sm rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-[#C7C4BC] mb-1.5">
                        Or Paste Image URL
                      </label>
                      <input
                        type="url"
                        value={content.hero.image.startsWith('data:') ? '' : content.hero.image}
                        onChange={(e) =>
                          void onUpdateContent({
                            ...content,
                            hero: { ...content.hero, image: e.target.value },
                          })
                        }
                        placeholder="https://..."
                        className="w-full min-h-[42px] px-3.5 py-2 text-sm rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: PUBLISH LIVE TO VERCEL & SETTINGS */}
              {activeTab === 'publish' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="p-6 rounded-xl bg-[#111116] border border-white/[0.09] space-y-4">
                    <h3 className="font-serif text-2xl text-[#F5F4F0]">
                      Publish Changes to All Visitors
                    </h3>
                    <p className="text-sm text-[#B8B5AD] leading-relaxed">
                      Edits you make here save immediately in your browser so you can preview them.
                      To make your new photos live for everyone visiting your Vercel website:
                    </p>
                    <ol className="space-y-2.5 text-sm text-[#E5E3DC] list-decimal list-inside">
                      <li>
                        Click <span className="text-[#D8B26E] font-medium">Download studio-content.json</span> below.
                      </li>
                      <li>
                        Upload or replace that file inside your GitHub repo at{' '}
                        <code className="font-mono text-xs text-[#D8B26E] bg-black/50 px-1.5 py-0.5 rounded">
                          public/studio-content.json
                        </code>
                        .
                      </li>
                      <li>Vercel automatically deploys the updated photography within 30 seconds.</li>
                    </ol>

                    <div className="pt-2 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          downloadStudioConfigJson(content);
                          flashStatus('Downloaded studio-content.json');
                        }}
                        className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 text-sm font-semibold text-[#070709] bg-[#D8B26E] hover:bg-[#E4C284] rounded-lg transition-colors cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download studio-content.json</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => importInputRef.current?.click()}
                        className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 text-sm font-medium text-[#E5E3DC] bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 rounded-lg transition-colors cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        <span>Import JSON Backup</span>
                      </button>
                      <input
                        ref={importInputRef}
                        type="file"
                        accept="application/json"
                        onChange={handleImportJson}
                        className="sr-only"
                      />
                    </div>
                  </div>

                  <div className="p-6 rounded-xl bg-[#111116] border border-white/[0.09] space-y-6">
                    <form onSubmit={handleSaveNewPin} className="space-y-3">
                      <h3 className="font-serif text-2xl text-[#F5F4F0]">Change Admin Passcode</h3>
                      <p className="text-xs text-[#9C9A93]">
                        Update the quick-access passcode for Studio Admin on this device.
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="password"
                          value={newPinValue}
                          onChange={(e) => setNewPinValue(e.target.value)}
                          placeholder="New passcode (min 4 chars)"
                          className="flex-1 min-h-[42px] px-3.5 py-2 text-sm rounded-lg bg-[#070709] border border-white/12 text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 text-sm font-medium text-[#070709] bg-[#D8B26E] hover:bg-[#E4C284] rounded-lg transition-colors cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          <span>Save</span>
                        </button>
                      </div>
                    </form>

                    <div className="pt-5 border-t border-white/[0.08] space-y-3">
                      <h4 className="text-sm font-semibold text-[#F5F4F0]">
                        Restore Original Photos
                      </h4>
                      <p className="text-xs text-[#9C9A93] leading-relaxed">
                        Clear local edits in this browser and return to the original published
                        photography set.
                      </p>
                      <button
                        type="button"
                        onClick={async () => {
                          await onResetDefaults();
                          flashStatus('Restored default photography.');
                        }}
                        className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 text-xs sm:text-sm font-medium text-[#F4A6A6] bg-[#281515] hover:bg-[#3A1B1B] border border-[#F4A6A6]/25 rounded-lg transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Reset Local Edits</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
