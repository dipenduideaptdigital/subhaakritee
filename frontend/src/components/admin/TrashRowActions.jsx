import React from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import Can from '../shared/Can';

const TrashRowActions = ({ permissionPrefix, onRestore, onPermanentDelete, disabled }) => (
  <>
    <Can permission={`${permissionPrefix}.edit`}>
      <button
        type="button"
        onClick={onRestore}
        disabled={disabled}
        className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-md text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        title="Restore as draft"
      >
        <RotateCcw className="w-4 h-4" />
        Restore
      </button>
    </Can>
    <Can permission={`${permissionPrefix}.delete`}>
      <button
        type="button"
        onClick={onPermanentDelete}
        disabled={disabled}
        className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-md text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
        title="Delete permanently"
      >
        <Trash2 className="w-4 h-4" />
        Delete permanently
      </button>
    </Can>
  </>
);

export default TrashRowActions;