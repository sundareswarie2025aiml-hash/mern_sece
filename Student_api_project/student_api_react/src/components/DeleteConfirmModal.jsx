import { useEffect } from 'react';
import { CloseIcon, TrashIcon } from './Icons';

export default function DeleteConfirmModal({
  student,
  isDeleting,
  onClose,
  onConfirm,
}) {
  useEffect(() => {
    if (!student) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isDeleting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [student, isDeleting, onClose]);

  if (!student) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={() => {
        if (!isDeleting) onClose();
      }}
    >
      <div className="modal modal--sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <div>
            <h2 id="delete-modal-title" className="modal__title">
              Delete Student
            </h2>
            <p className="modal__subtitle">This action cannot be undone.</p>
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            onClick={onClose}
            disabled={isDeleting}
            aria-label="Close delete confirmation"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="modal__body">
          <p className="delete-copy">
            Are you sure you want to remove <strong>{student.name}</strong> ({student.course}) from
            the student directory? Any uploaded profile image will also be removed from Cloudinary.
          </p>
        </div>

        <div className="modal__footer">
          <button
            type="button"
            className="btn btn--ghost"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--danger"
            onClick={() => onConfirm(student)}
            disabled={isDeleting}
          >
            <TrashIcon size={15} />
            <span>{isDeleting ? 'Deleting...' : 'Delete Student'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
