import React from 'react';
import { X, Trash2 } from 'lucide-react';

const DeleteConfirmationModal = ({ isOpen, onClose, onConfirm, title }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[100] p-4">
      <div className="bg-[#131316] w-full max-w-md p-6 rounded-3xl border border-zinc-800 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center shrink-0">
            <Trash2 size={24} className="text-red-400" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-purple-500">Delete Document</h2>
            <p className="text-sm text-zinc-400 truncate max-w-[280px]">
              {title ? `Are you sure you want to delete "${title}"?` : 'Are you sure you want to delete this document?'}
            </p>
          </div>
        </div>
        <p className="mt-4 text-xs text-zinc-500 leading-relaxed">
          This action cannot be undone. All slide content and branding associated with this presentation will be permanently removed from your local storage.
        </p>
        <div className="flex justify-end gap-3 mt-8">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl font-medium text-zinc-300 hover:text-purple-500 hover:bg-zinc-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-5 py-2.5 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-purple-500 rounded-xl font-medium transition-all border border-red-500/20 hover:border-red-500 shadow-lg shadow-red-500/10"
          >
            Delete Permanently
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmationModal;
