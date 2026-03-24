import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Course, CourseId, Student, StudentId } from "../backend";
import { useActor } from "./useActor";

export function useListStudents() {
  const { actor, isFetching } = useActor();
  return useQuery<Student[]>({
    queryKey: ["students"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listStudents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetStudent(studentId: StudentId | undefined) {
  const { actor, isFetching } = useActor();
  return useQuery<Student>({
    queryKey: ["student", studentId?.toString()],
    queryFn: async () => {
      if (!actor || studentId === undefined) throw new Error("No actor or id");
      return actor.getStudent(studentId);
    },
    enabled: !!actor && !isFetching && studentId !== undefined,
  });
}

export function useListCourses() {
  const { actor, isFetching } = useActor();
  return useQuery<Course[]>({
    queryKey: ["courses"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listCourses();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddStudent() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (student: Student) => {
      if (!actor) throw new Error("No actor");
      return actor.addStudent(student);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["students"] }),
  });
}

export function useUpdateStudent() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (student: Student) => {
      if (!actor) throw new Error("No actor");
      return actor.updateStudent(student);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["students"] }),
  });
}

export function useDeleteStudent() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (studentId: StudentId) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteStudent(studentId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["students"] }),
  });
}

export function useAddCourse() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (course: Course) => {
      if (!actor) throw new Error("No actor");
      return actor.addCourse(course);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["courses"] }),
  });
}

export function useUpdateCourse() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (course: Course) => {
      if (!actor) throw new Error("No actor");
      return actor.updateCourse(course);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["courses"] }),
  });
}

export function useDeleteCourse() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (courseId: CourseId) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteCourse(courseId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["courses"] }),
  });
}

export function useSeedData() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      const SAMPLE_COURSES: Course[] = [
        {
          id: "CS101",
          name: "Introduction to Computer Science",
          department: "Computer Science",
          credits: BigInt(3),
        },
        {
          id: "ENG201",
          name: "Circuit Analysis",
          department: "Engineering",
          credits: BigInt(4),
        },
        {
          id: "BUS101",
          name: "Principles of Marketing",
          department: "Business",
          credits: BigInt(3),
        },
        {
          id: "ART110",
          name: "History of Visual Arts",
          department: "Arts",
          credits: BigInt(2),
        },
        {
          id: "CS201",
          name: "Data Structures & Algorithms",
          department: "Computer Science",
          credits: BigInt(4),
        },
      ];
      const SAMPLE_STUDENTS: Student[] = [
        {
          id: BigInt(1001),
          fullName: "Aisha Rahman",
          email: "aisha.rahman@university.edu",
          phone: "+1-555-0101",
          department: "Computer Science",
          year: BigInt(2),
          gpa: 3.85,
          dob: BigInt(Date.UTC(2002, 4, 15) * 1_000_000),
          courses: ["CS101", "CS201"],
        },
        {
          id: BigInt(1002),
          fullName: "Marcus Johnson",
          email: "marcus.j@university.edu",
          phone: "+1-555-0102",
          department: "Engineering",
          year: BigInt(3),
          gpa: 3.62,
          dob: BigInt(Date.UTC(2001, 8, 22) * 1_000_000),
          courses: ["ENG201", "CS101"],
        },
        {
          id: BigInt(1003),
          fullName: "Priya Patel",
          email: "priya.patel@university.edu",
          phone: "+1-555-0103",
          department: "Business",
          year: BigInt(1),
          gpa: 3.91,
          dob: BigInt(Date.UTC(2003, 1, 8) * 1_000_000),
          courses: ["BUS101"],
        },
        {
          id: BigInt(1004),
          fullName: "Ethan Nakamura",
          email: "ethan.n@university.edu",
          phone: "+1-555-0104",
          department: "Computer Science",
          year: BigInt(4),
          gpa: 3.45,
          dob: BigInt(Date.UTC(2000, 6, 30) * 1_000_000),
          courses: ["CS101", "CS201", "ART110"],
        },
        {
          id: BigInt(1005),
          fullName: "Sofia Morales",
          email: "sofia.m@university.edu",
          phone: "+1-555-0105",
          department: "Arts",
          year: BigInt(2),
          gpa: 3.78,
          dob: BigInt(Date.UTC(2002, 11, 3) * 1_000_000),
          courses: ["ART110", "BUS101"],
        },
        {
          id: BigInt(1006),
          fullName: "James Okafor",
          email: "james.o@university.edu",
          phone: "+1-555-0106",
          department: "Engineering",
          year: BigInt(1),
          gpa: 3.55,
          dob: BigInt(Date.UTC(2003, 3, 19) * 1_000_000),
          courses: ["ENG201"],
        },
        {
          id: BigInt(1007),
          fullName: "Lily Chen",
          email: "lily.chen@university.edu",
          phone: "+1-555-0107",
          department: "Business",
          year: BigInt(3),
          gpa: 3.88,
          dob: BigInt(Date.UTC(2001, 7, 11) * 1_000_000),
          courses: ["BUS101", "ART110"],
        },
      ];
      await Promise.all(
        SAMPLE_COURSES.map((c) => actor.addCourse(c).catch(() => {})),
      );
      await Promise.all(
        SAMPLE_STUDENTS.map((s) => actor.addStudent(s).catch(() => {})),
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["students"] });
      qc.invalidateQueries({ queryKey: ["courses"] });
    },
  });
}
