import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Student {
    id: StudentId;
    dob: Time;
    gpa: number;
    courses: Array<CourseId>;
    year: bigint;
    fullName: string;
    email: string;
    phone: string;
    department: string;
}
export type Time = bigint;
export type CourseId = string;
export type StudentId = bigint;
export interface UserProfile {
    name: string;
}
export interface Course {
    id: CourseId;
    credits: bigint;
    name: string;
    department: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addCourse(course: Course): Promise<void>;
    addStudent(student: Student): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteCourse(courseId: CourseId): Promise<void>;
    deleteStudent(studentId: StudentId): Promise<void>;
    filterStudentsByDepartment(dept: string): Promise<Array<Student>>;
    filterStudentsByYear(year: bigint): Promise<Array<Student>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCourse(courseId: CourseId): Promise<Course>;
    getStudent(studentId: StudentId): Promise<Student>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listCourses(): Promise<Array<Course>>;
    listStudents(): Promise<Array<Student>>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchStudentsByName(name: string): Promise<Array<Student>>;
    updateCourse(course: Course): Promise<void>;
    updateStudent(student: Student): Promise<void>;
}
