import { formatDate, formatYearLabel } from '../utils/studentHelpers';
import { EyeIcon, PencilIcon, TrashIcon } from './Icons';
import StudentAvatar from './StudentAvatar';

export default function StudentTable({ students, onView, onEdit, onDelete }) {
  return (
    <div className="table-wrap">
      <table className="student-table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Course</th>
            <th>Year</th>
            <th>Added</th>
            <th>ID</th>
            <th className="student-table__actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student._id}>
              <td>
                <div className="table-student-cell">
                  <StudentAvatar
                    name={student.name}
                    src={student.profile_image}
                    size="sm"
                  />
                  <button
                    type="button"
                    className="table-student-name"
                    onClick={() => onView(student)}
                  >
                    {student.name}
                  </button>
                </div>
              </td>
              <td>{student.course}</td>
              <td>
                <span className={`year-badge year-badge--${student.year}`}>
                  {formatYearLabel(student.year)}
                </span>
              </td>
              <td className="muted-cell">{formatDate(student.createdAt)}</td>
              <td className="mono muted-cell" title={student._id}>
                {student._id ? `...${student._id.slice(-8)}` : '—'}
              </td>
              <td className="student-table__actions-col">
                <div className="table-actions">
                  <button
                    type="button"
                    className="btn btn--ghost btn--icon btn--sm"
                    onClick={() => onView(student)}
                    title="View details"
                    aria-label={`View details for ${student.name}`}
                  >
                    <EyeIcon size={15} />
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--icon btn--sm"
                    onClick={() => onEdit(student)}
                    title="Edit student"
                    aria-label={`Edit ${student.name}`}
                  >
                    <PencilIcon size={15} />
                  </button>
                  <button
                    type="button"
                    className="btn btn--danger-ghost btn--icon btn--sm"
                    onClick={() => onDelete(student)}
                    title="Delete student"
                    aria-label={`Delete ${student.name}`}
                  >
                    <TrashIcon size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
