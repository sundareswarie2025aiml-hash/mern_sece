import { useEffect, useState } from 'react';
import { getStudentById } from '../services/studentApi';
import { formatDateTime, formatYearLabel } from '../utils/studentHelpers';
import { CloseIcon, PencilIcon, TrashIcon } from './Icons';
import StudentAvatar from './StudentAvatar';

export default function StudentDetailModal({
  student,
  onClose,
  onEdit,
  onDelete,
}) {
  const [fetchedRecord, setFetchedRecord] = useState(null);

  useEffect(() => {
    if (!student?._id) return undefined;

    let cancelled = false;
    getStudentById(student._id)
      .then((res) => {
        if (!cancelled) {
          setFetchedRecord({ id: student._id, data: res?.data || null });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFetchedRecord({ id: student._id, data: null });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [student?._id]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!student) return null;

  const isFetching = fetchedRecord?.id !== student._id;
  const activeStudent =
    (fetchedRecord?.id === student._id && fetchedRecord.data) || student;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={onClose}
    >
      <div className="modal modal--sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <div>
            <h2 id="detail-modal-title" className="modal__title">
              Student Profile
            </h2>
            <p className="modal__subtitle">
              {isFetching ? 'Syncing latest record...' : 'Full database record'}
            </p>
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            onClick={onClose}
            aria-label="Close student profile"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="modal__body">
          <div className="detail-hero">
            <StudentAvatar
              name={activeStudent.name}
              src={activeStudent.profile_image}
              size="xl"
            />
            <div>
              <h3 className="detail-hero__name">{activeStudent.name}</h3>
              <p className="detail-hero__course">{activeStudent.course}</p>
              <span className={`year-badge year-badge--${activeStudent.year}`}>
                {formatYearLabel(activeStudent.year)}
              </span>
            </div>
          </div>

          <dl className="detail-list">
            <div className="detail-list__item">
              <dt>Student ID</dt>
              <dd className="mono">{activeStudent._id}</dd>
            </div>
            <div className="detail-list__item">
              <dt>Course</dt>
              <dd>{activeStudent.course}</dd>
            </div>
            <div className="detail-list__item">
              <dt>Academic Year</dt>
              <dd>Year {activeStudent.year}</dd>
            </div>
            <div className="detail-list__item">
              <dt>Created At</dt>
              <dd>{formatDateTime(activeStudent.createdAt)}</dd>
            </div>
            <div className="detail-list__item">
              <dt>Last Updated</dt>
              <dd>{formatDateTime(activeStudent.updatedAt)}</dd>
            </div>
            {activeStudent.profile_image && (
              <div className="detail-list__item">
                <dt>Profile Image</dt>
                <dd>
                  <a
                    href={activeStudent.profile_image}
                    target="_blank"
                    rel="noreferrer"
                    className="link-btn"
                  >
                    Open full image
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </div>

        <div className="modal__footer">
          <button
            type="button"
            className="btn btn--danger-ghost"
            onClick={() => {
              onClose();
              onDelete(activeStudent);
            }}
          >
            <TrashIcon size={15} />
            <span>Delete</span>
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              onClose();
              onEdit(activeStudent);
            }}
          >
            <PencilIcon size={15} />
            <span>Edit Student</span>
          </button>
        </div>
      </div>
    </div>
  );
}
