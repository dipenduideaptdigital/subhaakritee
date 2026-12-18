import React, { useId, useRef, useState } from 'react';
import { GripVertical } from 'lucide-react';

const HeaderMenuEditor = ({ title, items, defaultItems, onLabelChange, onMove }) => {
  const helpId = useId();
  const listRef = useRef(null);
  const activeDrag = useRef(null);
  const [dragPreview, setDragPreview] = useState(null);

  const getTarget = (event) => {
    const row = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-header-link]');
    return row?.parentElement === listRef.current ? row.dataset.headerLink : null;
  };

  const startDrag = (event, id) => {
    if (event.button !== 0 || activeDrag.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    activeDrag.current = { id, pointerId: event.pointerId };
    setDragPreview({ id, target: id });
  };

  const moveDrag = (event) => {
    const drag = activeDrag.current;
    if (drag?.pointerId !== event.pointerId) return;
    const target = getTarget(event);
    setDragPreview(current => current?.target === target ? current : { id: drag.id, target });
  };

  const endDrag = (event, dropped = false) => {
    const drag = activeDrag.current;
    if (drag?.pointerId !== event.pointerId) return;
    activeDrag.current = null;
    setDragPreview(null);
    if (!dropped) return;

    const target = getTarget(event);
    if (target && target !== drag.id) onMove(drag.id, target);
  };

  const moveWithKeyboard = (event, index) => {
    if (activeDrag.current || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const target = items[index + (event.key === 'ArrowUp' ? -1 : 1)];
    if (!target) return;

    const handle = event.currentTarget;
    onMove(items[index].id, target.id);
    requestAnimationFrame(() => handle.focus());
  };

  return (
    <section>
      <h3 className="text-sm font-semibold">{title}</h3>
      <p id={helpId} className="mb-3 mt-1 text-xs text-zinc-600 dark:text-zinc-400">
        Drag the handles to reorder, or focus a handle and press the up or down arrow key.
      </p>
      <ol ref={listRef} className="space-y-2">
        {items.map((item, index) => {
          const defaultLabel = defaultItems.find(entry => entry.id === item.id).label;
          const isDragged = dragPreview?.id === item.id;
          const isTarget = dragPreview?.target === item.id && !isDragged;

          return (
            <li
              key={item.id}
              data-header-link={item.id}
              className={`flex items-center gap-2 rounded-xl border p-2 dark:bg-zinc-950 sm:gap-3 ${
                isTarget ? 'border-blue-500 ring-1 ring-blue-500' : 'border-zinc-200 dark:border-zinc-700'
              } ${isDragged ? 'opacity-50' : ''}`}
            >
              <button
                type="button"
                aria-label={`Reorder ${item.label || defaultLabel}, position ${index + 1} of ${items.length}`}
                aria-describedby={helpId}
                onPointerDown={event => startDrag(event, item.id)}
                onPointerMove={moveDrag}
                onPointerUp={event => endDrag(event, true)}
                onPointerCancel={endDrag}
                onLostPointerCapture={endDrag}
                onKeyDown={event => moveWithKeyboard(event, index)}
                className="shrink-0 touch-none cursor-grab select-none rounded-md p-2 text-zinc-500 hover:bg-zinc-100 active:cursor-grabbing dark:hover:bg-zinc-800"
              >
                <GripVertical className="h-5 w-5" aria-hidden="true" />
              </button>
              <span className="w-16 shrink-0 text-xs text-zinc-600 dark:text-zinc-400 sm:w-24">
                {defaultLabel}{item.id === 'home' && ' (mobile)'}
              </span>
              <input
                aria-label={`${title} ${defaultLabel} label`}
                value={item.label}
                onChange={event => onLabelChange(item.id, event.target.value)}
                required
                maxLength={50}
                className="w-full min-w-0 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 dark:border-zinc-700 dark:bg-zinc-900"
              />
            </li>
          );
        })}
      </ol>
    </section>
  );
};

export default HeaderMenuEditor;
