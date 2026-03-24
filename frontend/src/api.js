import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
});

export const getFaculties = () => api.get('/faculty/');
export const getCourses = () => api.get('/courses/');
export const getClassrooms = () => api.get('/classrooms/');
export const getTimetable = () => api.get('/timetable/');
export const generateTimetable = () => api.post('/timetable/generate');

export const addFaculty = (data) => api.post('/faculty/', data);
export const addCourse = (data) => api.post('/courses/', data);
export const addClassroom = (data) => api.post('/classrooms/', data);
