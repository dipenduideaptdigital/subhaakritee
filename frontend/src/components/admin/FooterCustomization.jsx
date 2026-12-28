import React, { useEffect, useRef, useState } from 'react';
import { Settings, Plus, Trash2, Mail, Phone, MapPin, ArrowLeftRight, GripVertical } from 'lucide-react';
import { MAX_LEGAL_LINKS } from '../../config/footerLegalLinks';
import { defaultFooterData } from '../../config/footerDefaults';

const defaultColumns = [
  { linksKey: 'links2', titleKey: 'linksTitle2' },
  { linksKey: 'links1', titleKey: 'linksTitle1' }
];
const linkInputClass = 'mt-1 w-full min-w-0 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100';

const getDropIndex = (list, x, y) => {
  const row = document.elementFromPoint(x, y)?.closest('[data-link-index]');
  return row?.parentElement === list ? Number(row.dataset.linkIndex) : null;
};

const FooterCustomization = ({
  footerData,
  onChange,
  onLinkChange,
  onAddLink,
  onDeleteLink,
  onMoveLink,
  onSwapColumns
}) => {
  const columns = footerData.reverseLinkColumns ? [...defaultColumns].reverse() : defaultColumns;
  const legalLinks = footerData.legalLinks || [];
  const dragRef = useRef(null);
  const scrollFrameRef = useRef(null);
  const [dragPreview, setDragPreview] = useState(null);

  useEffect(() => () => cancelAnimationFrame(scrollFrameRef.current), []);

  const updateDropTarget = (drag) => {
    const dropIndex = getDropIndex(drag.list, drag.x, drag.y);
    if (dropIndex === drag.dropIndex) return;

    drag.dropIndex = dropIndex;
    setDragPreview({ columnKey: drag.columnKey, index: drag.index, dropIndex });
  };

  const scrollWhileDragging = () => {
    const drag = dragRef.current;
    if (!drag) return;

    const { top, bottom, left, right } = drag.list.getBoundingClientRect();
    if (drag.x >= left && drag.x <= right && drag.y >= top && drag.y <= bottom) {
      const previousScroll = drag.list.scrollTop;
      if (drag.y < top + 36) drag.list.scrollTop -= 8;
      if (drag.y > bottom - 36) drag.list.scrollTop += 8;
      if (drag.list.scrollTop !== previousScroll) updateDropTarget(drag);
    }

    scrollFrameRef.current = requestAnimationFrame(scrollWhileDragging);
  };

  const startDrag = (event, columnKey, index) => {
    if (event.button !== 0 || dragRef.current) return;

    const handle = event.currentTarget;
    const list = handle.closest('[data-link-list]');
    handle.setPointerCapture(event.pointerId);
    dragRef.current = {
      columnKey,
      index,
      dropIndex: index,
      list,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    setDragPreview({ columnKey, index, dropIndex: index });
    scrollFrameRef.current = requestAnimationFrame(scrollWhileDragging);
  };

  const moveDrag = (event) => {
    const drag = dragRef.current;
    if (drag?.pointerId !== event.pointerId) return;

    drag.x = event.clientX;
    drag.y = event.clientY;
    updateDropTarget(drag);
  };

  const finishDrag = (event, dropped = false) => {
    const drag = dragRef.current;
    if (drag?.pointerId !== event.pointerId) return;

    dragRef.current = null;
    cancelAnimationFrame(scrollFrameRef.current);
    setDragPreview(null);

    if (dropped) {
      const dropIndex = getDropIndex(drag.list, event.clientX, event.clientY);
      if (dropIndex !== null && dropIndex !== drag.index) {
        onMoveLink(drag.columnKey, drag.index, dropIndex);
      }
    }
  };

  const moveWithKeyboard = (event, columnKey, index) => {
    if (dragRef.current || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;

    event.preventDefault();
    const nextIndex = index + (event.key === 'ArrowUp' ? -1 : 1);
    const list = event.currentTarget.closest('[data-link-list]');
    const nextHandle = list.querySelector(`[data-link-index="${nextIndex}"] [data-link-handle]`);
    if (nextHandle) {
      onMoveLink(columnKey, index, nextIndex);
      nextHandle.focus();
    }
  };

  return (
    <div className="space-y-8 font-sans text-left transition-colors duration-300">
      {/* General Settings Section */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden transition-colors duration-300">
        <div className="px-8 py-6 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-3 bg-zinc-50/50 dark:bg-zinc-800/50 transition-colors duration-300">
          <Settings className="w-6 h-6 text-purple-600 dark:text-purple-400 transition-colors" />
          <h2 className="text-xl font-semibold text-zinc-800 dark:text-zinc-100 transition-colors">Footer Identity & Socials</h2>
        </div>

        <div className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2 transition-colors">About / Description</label>
              <textarea
                name="description"
                value={footerData.description || ''}
                onChange={onChange}
                rows={3}
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:focus:ring-purple-400/20 focus:border-purple-500 dark:focus:border-purple-400 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm resize-y"
                placeholder="Enter general about text shown in the footer..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2 transition-colors">Copyright Text</label>
              <input
                type="text"
                name="copyrightText"
                value={footerData.copyrightText || ''}
                onChange={onChange}
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:focus:ring-purple-400/20 focus:border-purple-500 dark:focus:border-purple-400 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm"
              />
            </div>

            <div>
              <label htmlFor="footer-developer-credit-url" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                IdeaptDigital Website URL
              </label>
              <input
                id="footer-developer-credit-url"
                type="url"
                name="developerCreditUrl"
                value={footerData.developerCreditUrl || ''}
                onChange={onChange}
                maxLength={255}
                placeholder="https://"
                className={linkInputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2 transition-colors">Instagram Link</label>
              <input
                type="text"
                name="instagram"
                value={footerData.instagram || ''}
                onChange={onChange}
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:focus:ring-purple-400/20 focus:border-purple-500 dark:focus:border-purple-400 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2 transition-colors">Twitter Link</label>
              <input
                type="text"
                name="twitter"
                value={footerData.twitter || ''}
                onChange={onChange}
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:focus:ring-purple-400/20 focus:border-purple-500 dark:focus:border-purple-400 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2 transition-colors">Facebook Link</label>
              <input
                type="text"
                name="facebook"
                value={footerData.facebook || ''}
                onChange={onChange}
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:focus:ring-purple-400/20 focus:border-purple-500 dark:focus:border-purple-400 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2 transition-colors">LinkedIn Link</label>
              <input
                type="text"
                name="linkedin"
                value={footerData.linkedin || ''}
                onChange={onChange}
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:focus:ring-purple-400/20 focus:border-purple-500 dark:focus:border-purple-400 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Address & Contacts */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden transition-colors duration-300">
        <div className="px-8 py-6 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-3 bg-zinc-50/50 dark:bg-zinc-800/50 transition-colors duration-300">
          <MapPin className="w-6 h-6 text-emerald-600 dark:text-emerald-400 transition-colors" />
          <h2 className="text-xl font-semibold text-zinc-800 dark:text-zinc-100 transition-colors">Address &amp; Contacts</h2>
        </div>

        <div className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Location Heading</span>
              <input
                type="text"
                name="locationHeading"
                value={footerData.locationHeading ?? defaultFooterData.locationHeading}
                placeholder={defaultFooterData.locationHeading}
                maxLength={100}
                onChange={onChange}
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:focus:ring-emerald-400/20 focus:border-emerald-500 dark:focus:border-emerald-400 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm"
              />
            </label>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2 transition-colors">Address Info</label>
              <textarea
                name="address"
                value={footerData.address || ''}
                onChange={onChange}
                rows={2}
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:focus:ring-emerald-400/20 focus:border-emerald-500 dark:focus:border-emerald-400 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm resize-y"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2 flex items-center gap-1.5 transition-colors">
                <Phone className="w-4 h-4 text-zinc-400 dark:text-zinc-500" /> Main Phone
              </label>
              <input
                type="text"
                name="phone"
                value={footerData.phone || ''}
                onChange={onChange}
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:focus:ring-emerald-400/20 focus:border-emerald-500 dark:focus:border-emerald-400 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2 flex items-center gap-1.5 transition-colors">
                <Phone className="w-4 h-4 text-zinc-400 dark:text-zinc-500" /> Mobile / Secondary Phone
              </label>
              <input
                type="text"
                name="phone2"
                value={footerData.phone2 || ''}
                onChange={onChange}
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:focus:ring-emerald-400/20 focus:border-emerald-500 dark:focus:border-emerald-400 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2 flex items-center gap-1.5 transition-colors">
                <Mail className="w-4 h-4 text-zinc-400 dark:text-zinc-500" /> Primary Email
              </label>
              <input
                type="email"
                name="email"
                value={footerData.email || ''}
                onChange={onChange}
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:focus:ring-emerald-400/20 focus:border-emerald-500 dark:focus:border-emerald-400 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2 flex items-center gap-1.5 transition-colors">
                <Mail className="w-4 h-4 text-zinc-400 dark:text-zinc-500" /> Secondary Email
              </label>
              <input
                type="email"
                name="email2"
                value={footerData.email2 || ''}
                onChange={onChange}
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:focus:ring-emerald-400/20 focus:border-emerald-500 dark:focus:border-emerald-400 focus:bg-white dark:focus:bg-zinc-900 transition-all text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      <section aria-labelledby="footer-link-columns" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="footer-link-columns" className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Link Columns</h2>
          <button
            type="button"
            onClick={onSwapColumns}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 px-3 py-2 text-sm font-semibold hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            <ArrowLeftRight className="h-4 w-4" /> Swap Column Positions
          </button>
        </div>
        <p id="footer-link-reorder-help" className="text-sm text-zinc-600 dark:text-zinc-400">
          Drag a link by its handle to reorder it within its column. With the handle focused, you can also use the arrow keys.
        </p>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {columns.map(({ linksKey, titleKey }, position) => {
            const title = footerData[titleKey];
            const links = footerData[linksKey] || [];

            return (
              <div key={linksKey} className="min-w-0 rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {position === 0 ? 'Left' : 'Right'} Column / {title || 'Untitled'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => onAddLink(linksKey)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 transition-colors px-3 py-2 text-xs font-semibold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Link
                  </button>
                </div>

                <div className="space-y-4 p-5">
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    Column Title
                    <input
                      type="text"
                      name={titleKey}
                      value={title || ''}
                      onChange={onChange}
                      className={linkInputClass}
                    />
                  </label>
                  <div data-link-list className="max-h-[min(420px,55dvh)] space-y-3 overflow-y-auto p-1">
                    {links.map((link, index) => (
                      <div
                        key={index}
                        data-link-index={index}
                        className={`flex items-start gap-2 rounded-xl border border-zinc-200 p-3 dark:border-zinc-800 ${
                          dragPreview?.columnKey === linksKey && dragPreview.index === index ? 'opacity-50' : ''
                        } ${
                          dragPreview?.columnKey === linksKey && dragPreview.dropIndex === index && dragPreview.index !== index
                            ? (dragPreview.index < index ? 'border-b-2 !border-b-blue-600' : 'border-t-2 !border-t-blue-600')
                            : ''
                        }`}
                      >
                        <button
                          type="button"
                          data-link-handle
                          aria-label={`Reorder ${link.label || 'link'}, position ${index + 1} of ${links.length}`}
                          aria-describedby="footer-link-reorder-help"
                          title="Drag to reorder"
                          onPointerDown={(event) => startDrag(event, linksKey, index)}
                          onPointerMove={moveDrag}
                          onPointerUp={(event) => finishDrag(event, true)}
                          onPointerCancel={finishDrag}
                          onLostPointerCapture={finishDrag}
                          onKeyDown={(event) => moveWithKeyboard(event, linksKey, index)}
                          className="shrink-0 touch-none cursor-grab select-none rounded-md p-2 text-zinc-600 hover:bg-zinc-100 active:cursor-grabbing dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                          <GripVertical className="h-5 w-5" aria-hidden="true" />
                        </button>
                        <div className="min-w-0 flex-1 space-y-1">
                          <input
                            type="text"
                            aria-label={`Link ${index + 1} label`}
                            placeholder="Label"
                            value={link.label || ''}
                            onChange={(event) => onLinkChange(linksKey, index, 'label', event.target.value)}
                            className={linkInputClass}
                          />
                          <input
                            type="text"
                            aria-label={`Link ${index + 1} URL`}
                            placeholder="URL"
                            value={link.url || ''}
                            onChange={(event) => onLinkChange(linksKey, index, 'url', event.target.value)}
                            className={linkInputClass}
                          />
                        </div>
                        <button
                          type="button"
                          aria-label={`Delete ${link.label || 'link'}`}
                          title="Delete link"
                          onClick={() => onDeleteLink(linksKey, index)}
                          className="shrink-0 rounded-md p-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    {links.length === 0 && <p className="text-sm text-zinc-500">No links added yet.</p>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="footer-legal-links" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="footer-legal-links" className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Legal Links
          </h2>
          <button
            type="button"
            onClick={() => onAddLink('legalLinks')}
            disabled={legalLinks.length >= MAX_LEGAL_LINKS}
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" /> Add Link
          </button>
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Add a name and published page path or full URL. Blank rows are hidden from the footer.
        </p>
        <div className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {legalLinks.map((link, index) => (
            <div key={index} className="flex min-w-0 items-start gap-3 p-4">
              <div className="grid min-w-0 flex-1 gap-3 lg:grid-cols-2">
                <label className="block min-w-0 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Name
                  <input
                    type="text"
                    value={link.label || ''}
                    onChange={event => onLinkChange('legalLinks', index, 'label', event.target.value)}
                    placeholder="e.g. Disclaimer"
                    maxLength={100}
                    className={linkInputClass}
                  />
                </label>
                <label className="block min-w-0 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Link
                  <input
                    type="text"
                    value={link.url || ''}
                    onChange={event => onLinkChange('legalLinks', index, 'url', event.target.value)}
                    placeholder="/disclaimer"
                    maxLength={2048}
                    className={linkInputClass}
                  />
                </label>
              </div>
              <button
                type="button"
                aria-label={`Delete legal link ${link.label || index + 1}`}
                title="Delete legal link"
                onClick={() => onDeleteLink('legalLinks', index)}
                className="mt-6 shrink-0 rounded-md p-2 text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          {legalLinks.length === 0 && (
            <p className="p-4 text-sm text-zinc-500">No legal links. Add a link to display it in the footer.</p>
          )}
        </div>
      </section>
    </div>
  );
};

export default FooterCustomization;
