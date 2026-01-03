import { Student } from '../types';

export interface DepartmentStat {
  name: string;
  count: number;
  shortCode?: string; // Optional short code like CO, CSE, MECH
}

/**
 * Extracts unique departments from a list of students and counts students per department.
 * @param students The array of student objects.
 * @returns An array of DepartmentStat objects.
 */
export const getDepartmentStats = (students: Student[]): DepartmentStat[] => {
  const departmentMap = new Map<string, number>();

  students.forEach(student => {
    const branch = student.branch;
    departmentMap.set(branch, (departmentMap.get(branch) || 0) + 1);
  });

  const departmentStats: DepartmentStat[] = Array.from(departmentMap.entries()).map(([branch, count]) => ({
    name: branch,
    count: count,
    // Add logic here if shortCode needs to be derived from 'name'
    // For now, it will just use the full branch name for simplicity or if the name itself is the shortcode.
    // e.g., if branch names are "Computer Science Engineering", "Mechanical Engineering", etc.,
    // you might want to map them to "CSE", "MECH"
    // For now, assuming branch name itself can serve as the primary identifier.
    shortCode: branch, // Assuming branch name is sufficient for shortCode or can be derived externally
  }));

  // Sort departments alphabetically by name
  return departmentStats.sort((a, b) => a.name.localeCompare(b.name));
};

/**
 * Extracts unique semesters for a given department from a list of students.
 * @param students The array of student objects.
 * @param branch The department (branch) to filter by.
 * @returns An array of unique semester strings, sorted numerically.
 */
export const getUniqueSemestersForDepartment = (students: Student[], branch: string): string[] => {
  const semesters = new Set<string>();

  students.filter(student => student.branch === branch)
          .forEach(student => semesters.add(student.semester));

  // Sort semesters numerically if they are like "1", "2", "3" or "Sem 1", "Sem 2"
  // This sorting assumes semester strings can be converted to numbers for comparison.
  // If semesters are complex strings (e.g., "Fall 2023", "Spring 2024"), custom sorting logic may be needed.
  return Array.from(semesters).sort((a, b) => parseInt(a.replace('Sem ', '')) - parseInt(b.replace('Sem ', '')));
};
