import { useEffect, useMemo, useRef, useState } from 'react';
import {
  SUGGESTED_COURSES,
  YEAR_OPTIONS,
  validateImageFile,
  validateStudentForm,
} from '../utils/studentHelpers';
import { CloseIcon, UploadIcon } from './Icons';

export default function StudentFormModal({
  mode,
  initialStudent,
  isSubmitting,
  serverError,
  onClose,
  onSubmit,
}) {
  const isEdit = mode === 'edit' && Boolean(initialStudent);

  const [name, setName] = useState(() => (isEdit ? initialStudent.name || '' : ''));
  const [course, setCourse] = useState(() => (isEdit ? initialStudent.course || '' : ''));
  const [year, setYear] = useState(() => (isEdit ? String(initialStudent.year || 1) : '1'));
  const [profileImage, setProfileImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef(null);

  const objectPreviewUrl = useMemo(() => {
    if (!profileImage) return '';
    return URL.createObjectURL(profileImage);
  }, [profileImage]);

  useEffect(() => {
    return () => {
      if (objectPreviewUrl) {
        URL.revokeObjectURL(objectPreviewUrl);
      }
    };
  }, [objectPreviewUrl]);

  const previewUrl = objectPreviewUrl || (isEdit ? initialStudent?.profile_image || '' : '');

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSubmitting, onClose]);

  const handleFileSelection = (file) => {
    if (!file) return;
    const fileError = validateImageFile(file);
    if (fileError) {
      setErrors((prev) => ({ ...prev, profileImage: fileError }));
      return;
    }
    setErrors((prev) => {
      const next = { ...prev };
      delete next.profileImage;
      return next;
    });
    setProfileImage(file);
  };

  const handleClearNewFile = () => {
    setProfileImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateStudentForm({
      name,
      course,
      year,
      profileImage,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      name: name.trim(),
      course: course.trim(),
      year: Number(year),
      profileImage,
    });
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-form-title"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <div>
            <h2 id="student-form-title" className="modal__title">
              {isEdit ? 'Edit Student' : 'Add New Student'}
            </h2>
            <p className="modal__subtitle">
              {isEdit
                ? 'Update student details or upload a new profile image.'
                : 'Fill in the student record details below.'}
            </p>
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <form className="modal__body form-stack" onSubmit={handleSubmit} noValidate>
          {serverError && (
            <div className="alert alert--error" role="alert">
              {serverError}
            </div>
          )}

          <div className="form-field">
            <label htmlFor="student-name" className="form-label">
              Full Name <span className="required-mark">*</span>
            </label>
            <input
              id="student-name"
              type="text"
              className={`input ${errors.name ? 'input--error' : ''}`}
              placeholder="e.g. Aarav Sharma"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              disabled={isSubmitting}
              autoFocus
            />
            {errors.name && <p className="form-error">{errors.name}</p>}
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="student-course" className="form-label">
                Course <span className="required-mark">*</span>
              </label>
              <input
                id="student-course"
                type="text"
                list="suggested-courses"
                className={`input ${errors.course ? 'input--error' : ''}`}
                placeholder="e.g. Computer Science"
                value={course}
                onChange={(e) => {
                  setCourse(e.target.value);
                  if (errors.course) {
                    setErrors((prev) => ({ ...prev, course: undefined }));
                  }
                }}
                disabled={isSubmitting}
              />
              <datalist id="suggested-courses">
                {SUGGESTED_COURSES.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
              {errors.course && <p className="form-error">{errors.course}</p>}
            </div>

            <div className="form-field">
              <label htmlFor="student-year" className="form-label">
                Academic Year <span className="required-mark">*</span>
              </label>
              <select
                id="student-year"
                className={`select ${errors.year ? 'input--error' : ''}`}
                value={year}
                onChange={(e) => {
                  setYear(e.target.value);
                  if (errors.year) setErrors((prev) => ({ ...prev, year: undefined }));
                }}
                disabled={isSubmitting}
              >
                {YEAR_OPTIONS.map((yr) => (
                  <option key={yr} value={String(yr)}>
                    Year {yr}
                  </option>
                ))}
              </select>
              {errors.year && <p className="form-error">{errors.year}</p>}
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">
              Profile Photo <span className="form-hint">(Optional · JPG, PNG, WEBP · Max 2 MB)</span>
            </label>

            <div
              className={`upload-dropzone ${isDragging ? 'upload-dropzone--dragging' : ''} ${
                errors.profileImage ? 'upload-dropzone--error' : ''
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const droppedFile = e.dataTransfer.files?.[0];
                handleFileSelection(droppedFile);
              }}
            >
              {previewUrl ? (
                <div className="upload-preview">
                  <img src={previewUrl} alt="Selected profile preview" className="upload-preview__img" />
                  <div className="upload-preview__info">
                    <p className="upload-preview__name">
                      {profileImage ? profileImage.name : 'Current profile photo'}
                    </p>
                    <p className="upload-preview__meta">
                      {profileImage
                        ? `${(profileImage.size / 1024).toFixed(1)} KB`
                        : 'Upload a new file to replace this photo'}
                    </p>
                    <div className="upload-preview__actions">
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isSubmitting}
                      >
                        Change Photo
                      </button>
                      {profileImage && (
                        <button
                          type="button"
                          className="btn btn--danger-ghost btn--sm"
                          onClick={handleClearNewFile}
                          disabled={isSubmitting}
                        >
                          Revert
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="upload-dropzone__trigger"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isSubmitting}
                >
                  <UploadIcon size={24} />
                  <span>
                    <strong>Click to upload</strong> or drag and drop
                  </span>
                  <small>Uploaded directly via backend to Cloudinary</small>
                </button>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => handleFileSelection(e.target.files?.[0])}
                disabled={isSubmitting}
              />
            </div>

            {errors.profileImage && <p className="form-error">{errors.profileImage}</p>}
          </div>

          <div className="modal__footer">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? isEdit
                  ? 'Saving Changes...'
                  : 'Creating Student...'
                : isEdit
                  ? 'Save Changes'
                  : 'Create Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
