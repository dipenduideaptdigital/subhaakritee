import React from 'react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, sortableKeyboardCoordinates, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Copy, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import DynamicField from './DynamicField';
import { secondary } from './AdminUi';
import { FIELD_TYPES } from './formUtils';

function SortableField({ field, active, onSelect, onRemove, onDuplicate, index, total, move, disabled }) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id: field.id, disabled });
  return <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? .6 : 1 }}
    onClick={event => {
      if (!event.target.closest('button')) onSelect();
    }}
    className={`min-w-0 cursor-pointer rounded-lg border bg-white p-3 space-y-3 transition-colors dark:bg-zinc-900 ${active ? 'border-blue-500 ring-1 ring-blue-500/20' : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'}`}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <button type="button" {...attributes} {...listeners} disabled={disabled} className="touch-none p-1 cursor-grab focus-visible:ring-2 focus-visible:ring-blue-500 text-zinc-500" aria-label={`Drag ${field.label}`}><GripVertical className="w-5 h-5"/></button>
        <button type="button" className="rounded bg-zinc-100 px-2 py-1 text-xs font-medium text-left text-zinc-600 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:bg-zinc-800 dark:text-zinc-300" onClick={onSelect} aria-pressed={active} aria-label={`Select ${field.label || 'Untitled field'}`}>{FIELD_TYPES.find(([type]) => type === field.type)?.[1] || field.type}</button>
      </div>
      <div className="flex items-center gap-1">
        <button type="button" aria-label="Move field up" disabled={disabled || index === 0} className="p-1.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-30" onClick={() => move(index, index - 1)}><ArrowUp className="w-4 h-4"/></button>
        <button type="button" aria-label="Move field down" disabled={disabled || index === total - 1} className="p-1.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-30" onClick={() => move(index, index + 1)}><ArrowDown className="w-4 h-4"/></button>
        <button type="button" aria-label="Duplicate field" disabled={disabled || total >= 40} onClick={() => onDuplicate(field.id)} className="p-1.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-30"><Copy className="w-4 h-4"/></button>
        <button type="button" aria-label="Remove field" disabled={disabled} onClick={() => onRemove(field.id)} className="p-1.5 rounded text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"><Trash2 className="w-4 h-4"/></button>
      </div>
    </div>
    <div aria-hidden="true" className="pointer-events-none select-none min-w-0">
      <DynamicField field={field} disabled builderPreview />
    </div>
    <p className="text-xs text-zinc-500 font-mono break-all">{field.key} · {field.width === 'full' ? 'Full width' : 'Half width'}{field.required ? ' · Required' : ''}</p>
  </div>;
}
export default function BuilderCanvas({ fields, selected, onSelect, onRemove, onDuplicate, onReorder, disabled }) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const move = (from, to) => { if (from >= 0 && to >= 0 && to < fields.length && from !== to) onReorder(arrayMove(fields, from, to)); };
  return <div className="mx-auto max-w-2xl min-w-0 space-y-4">
    <div className="flex items-center justify-between gap-2"><h2 className="font-semibold">Form fields</h2><span className="text-xs tabular-nums text-zinc-500">{fields.length} / 40</span></div>
    {!fields.length ? <div className="flex min-h-[200px] items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-4 py-12 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/40">Choose a field type to start building your form.</div> :
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={({ active, over }) => {
        if (over && active.id !== over.id) move(fields.findIndex(f => f.id === active.id), fields.findIndex(f => f.id === over.id));
      }}>
        <SortableContext items={fields.map(f => f.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">{fields.map((field, index) => <SortableField key={field.id} field={field} active={selected === field.id}
            onSelect={() => onSelect(field.id)} onRemove={onRemove} onDuplicate={onDuplicate} index={index} total={fields.length} move={move} disabled={disabled}/>)}</div>
        </SortableContext>
      </DndContext>}
    <button type="button" onClick={() => onSelect(null)} className={secondary + ' w-full'}>Form settings</button>
  </div>;
}
