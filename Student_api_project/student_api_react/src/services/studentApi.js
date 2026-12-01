const DEFAULT_API_BASE = 'http://localhost:3000';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE
).replace(/\/+$/, '');

export const STUDENTS_ENDPOINT = `${API_BASE_URL}/api/students`;

class ApiError extends Error {
  constructor(message, status = 0, payload = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

async function parseResponse(response) {
  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    const message =
      data?.message ||
      `Request failed with status ${response.status}${response.statusText ? ` (${response.statusText})` : ''}`;
    throw new ApiError(message, response.status, data);
  }

  return data;
}

async function request(url, options = {}) {
  try {
    const response = await fetch(url, options);
    return await parseResponse(response);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(
      'Unable to reach the backend server. Ensure student_api_node is running on http://localhost:3000.',
      0,
      null
    );
  }
}

export function buildStudentFormData({ name, course, year, profileImage }) {
  const formData = new FormData();
  formData.append('name', name.trim());
  formData.append('course', course.trim());
  formData.append('year', String(Number(year)));

  if (profileImage instanceof File) {
    formData.append('profile_image', profileImage);
  }

  return formData;
}

export async function checkApiHealth() {
  return request(`${API_BASE_URL}/`);
}

export async function getStudents() {
  return request(STUDENTS_ENDPOINT);
}

export async function getStudentById(id) {
  return request(`${STUDENTS_ENDPOINT}/${encodeURIComponent(id)}`);
}

export async function createStudent(studentData) {
  const body = buildStudentFormData(studentData);
  return request(STUDENTS_ENDPOINT, {
    method: 'POST',
    body,
  });
}

export async function updateStudent(id, studentData) {
  const body = buildStudentFormData(studentData);
  return request(`${STUDENTS_ENDPOINT}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body,
  });
}

export async function patchStudent(id, partialData) {
  const formData = new FormData();
  if (partialData.name !== undefined) {
    formData.append('name', partialData.name.trim());
  }
  if (partialData.course !== undefined) {
    formData.append('course', partialData.course.trim());
  }
  if (partialData.year !== undefined) {
    formData.append('year', String(Number(partialData.year)));
  }
  if (partialData.profileImage instanceof File) {
    formData.append('profile_image', partialData.profileImage);
  }

  return request(`${STUDENTS_ENDPOINT}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: formData,
  });
}

export async function deleteStudent(id) {
  return request(`${STUDENTS_ENDPOINT}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export { ApiError };
