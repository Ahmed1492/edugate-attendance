/**
 * React Hook for Local Storage Management
 * Provides reactive state management with localStorage persistence
 */

import { useState, useEffect, useCallback } from 'react';
import localStorageService from '../services/localStorageService';
import dataAccess from '../services/dataAccessObjects';

/**
 * Custom hook for managing localStorage data with React state
 */
export const useLocalStorage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize data on mount
  useEffect(() => {
    try {
      localStorageService.initialize();
      const initialData = localStorageService.getData();
      setData(initialData);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, []);

  // Refresh data from localStorage
  const refreshData = useCallback(() => {
    try {
      const freshData = localStorageService.getData();
      setData(freshData);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  // Update data and refresh state
  const updateData = useCallback((newData) => {
    try {
      const success = localStorageService.setData(newData);
      if (success) {
        setData(newData);
        setError(null);
        return true;
      }
      return false;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }, []);

  return {
    data,
    loading,
    error,
    refreshData,
    updateData,
    storageService: localStorageService,
    dataAccess
  };
};

/**
 * Hook for managing specific data sections
 */
export const useDataSection = (sectionName) => {
  const [sectionData, setSectionData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Get the appropriate DAO based on section name
  const getDAO = useCallback(() => {
    switch (sectionName) {
      case 'admin_prof_accounts':
        return dataAccess.adminProfAccounts;
      case 'student_accounts':
        return dataAccess.studentAccounts;
      case 'prof':
        return dataAccess.professors;
      case 'courses':
        return dataAccess.courses;
      case 'student':
        return dataAccess.students;
      case 'groups':
        return dataAccess.groups;
      case 'roles':
        return dataAccess.roles;
      default:
        return null;
    }
  }, [sectionName]);

  // Load section data
  const loadData = useCallback(() => {
    try {
      setLoading(true);
      const dao = getDAO();
      if (dao) {
        const data = dao.getAll();
        setSectionData(data);
      }
      setLoading(false);
      setError(null);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, [getDAO]);

  // Initialize on mount
  useEffect(() => {
    localStorageService.initialize();
    loadData();
  }, [loadData]);

  // CRUD operations
  const add = useCallback((item) => {
    try {
      const dao = getDAO();
      if (dao) {
        const success = dao.add(item);
        if (success) {
          loadData();
          return true;
        }
      }
      return false;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }, [getDAO, loadData]);

  const update = useCallback((id, updatedItem) => {
    try {
      const dao = getDAO();
      if (dao) {
        const success = dao.update(id, updatedItem);
        if (success) {
          loadData();
          return true;
        }
      }
      return false;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }, [getDAO, loadData]);

  const remove = useCallback((id) => {
    try {
      const dao = getDAO();
      if (dao) {
        const success = dao.delete(id);
        if (success) {
          loadData();
          return true;
        }
      }
      return false;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }, [getDAO, loadData]);

  const search = useCallback((searchTerm, searchFields) => {
    try {
      const dao = getDAO();
      if (dao) {
        return dao.search(searchTerm, searchFields);
      }
      return [];
    } catch (err) {
      setError(err.message);
      return [];
    }
  }, [getDAO]);

  return {
    data: sectionData,
    loading,
    error,
    add,
    update,
    remove,
    search,
    refresh: loadData,
    dao: getDAO()
  };
};

/**
 * Hook for admin/professor accounts management
 */
export const useAdminProfAccounts = () => {
  const sectionHook = useDataSection('admin_prof_accounts');

  const authenticate = useCallback((username, password) => {
    return sectionHook.dao?.authenticate(username, password);
  }, [sectionHook.dao]);

  const getByRole = useCallback((role) => {
    return sectionHook.dao?.getByRole(role) || [];
  }, [sectionHook.dao]);

  const updatePassword = useCallback((id, newPassword) => {
    const success = sectionHook.dao?.updatePassword(id, newPassword);
    if (success) {
      sectionHook.refresh();
    }
    return success;
  }, [sectionHook.dao, sectionHook.refresh]);

  return {
    ...sectionHook,
    authenticate,
    getByRole,
    updatePassword,
    getAdmins: () => getByRole('Admin'),
    getDoctors: () => getByRole('Doctor')
  };
};

/**
 * Hook for student accounts management
 */
export const useStudentAccounts = () => {
  const sectionHook = useDataSection('student_accounts');

  const authenticate = useCallback((username, password) => {
    return sectionHook.dao?.authenticate(username, password);
  }, [sectionHook.dao]);

  const updatePassword = useCallback((id, newPassword) => {
    const success = sectionHook.dao?.updatePassword(id, newPassword);
    if (success) {
      sectionHook.refresh();
    }
    return success;
  }, [sectionHook.dao, sectionHook.refresh]);

  return {
    ...sectionHook,
    authenticate,
    updatePassword
  };
};

/**
 * Hook for professors management
 */
export const useProfessors = () => {
  const sectionHook = useDataSection('prof');

  const addCourse = useCallback((professorId, course) => {
    const success = sectionHook.dao?.addCourse(professorId, course);
    if (success) {
      sectionHook.refresh();
    }
    return success;
  }, [sectionHook.dao, sectionHook.refresh]);

  const removeCourse = useCallback((professorId, courseCode) => {
    const success = sectionHook.dao?.removeCourse(professorId, courseCode);
    if (success) {
      sectionHook.refresh();
    }
    return success;
  }, [sectionHook.dao, sectionHook.refresh]);

  const setActiveStatus = useCallback((id, isActive) => {
    const success = sectionHook.dao?.setActiveStatus(id, isActive);
    if (success) {
      sectionHook.refresh();
    }
    return success;
  }, [sectionHook.dao, sectionHook.refresh]);

  return {
    ...sectionHook,
    addCourse,
    removeCourse,
    setActiveStatus,
    getActive: () => sectionHook.dao?.getActive() || [],
    getInactive: () => sectionHook.dao?.getInactive() || []
  };
};

/**
 * Hook for students management (course enrollments and attendance)
 */
export const useStudents = () => {
  const sectionHook = useDataSection('student');

  const addCourse = useCallback((studentId, course) => {
    const success = sectionHook.dao?.addCourse(studentId, course);
    if (success) {
      sectionHook.refresh();
    }
    return success;
  }, [sectionHook.dao, sectionHook.refresh]);

  const removeCourse = useCallback((studentId, courseCode) => {
    const success = sectionHook.dao?.removeCourse(studentId, courseCode);
    if (success) {
      sectionHook.refresh();
    }
    return success;
  }, [sectionHook.dao, sectionHook.refresh]);

  const updateAttendance = useCallback((studentId, courseIndex, weekIndex, attended) => {
    const success = sectionHook.dao?.updateAttendance(studentId, courseIndex, weekIndex, attended);
    if (success) {
      sectionHook.refresh();
    }
    return success;
  }, [sectionHook.dao, sectionHook.refresh]);

  const getAttendanceStats = useCallback((studentId, courseIndex) => {
    return sectionHook.dao?.getAttendanceStats(studentId, courseIndex);
  }, [sectionHook.dao]);

  return {
    ...sectionHook,
    addCourse,
    removeCourse,
    updateAttendance,
    getAttendanceStats
  };
};

/**
 * Hook for courses management
 */
export const useCourses = () => {
  const sectionHook = useDataSection('courses');

  const exists = useCallback((code) => {
    return sectionHook.dao?.exists(code) || false;
  }, [sectionHook.dao]);

  const getByCode = useCallback((code) => {
    return sectionHook.dao?.getByCode(code);
  }, [sectionHook.dao]);

  return {
    ...sectionHook,
    exists,
    getByCode
  };
};

export default useLocalStorage;