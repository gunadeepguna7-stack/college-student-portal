import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Building,
  Calendar,
  GraduationCap,
  Mail,
  Phone,
} from "lucide-react";
import { motion } from "motion/react";
import { useGetStudent, useListCourses } from "../hooks/useQueries";

const DEPT_COLORS: Record<string, string> = {
  "Computer Science": "bg-blue-100 text-blue-800",
  Engineering: "bg-orange-100 text-orange-800",
  Business: "bg-green-100 text-green-800",
  Arts: "bg-purple-100 text-purple-800",
};

function formatDob(ns: bigint): string {
  try {
    const ms = Number(ns) / 1_000_000;
    return new Date(ms).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return "—";
  }
}

function gpaLabel(gpa: number) {
  if (gpa >= 3.9)
    return { text: "Summa Cum Laude", cls: "bg-yellow-100 text-yellow-800" };
  if (gpa >= 3.7)
    return { text: "Magna Cum Laude", cls: "bg-emerald-100 text-emerald-800" };
  if (gpa >= 3.5)
    return { text: "Cum Laude", cls: "bg-blue-100 text-blue-800" };
  return null;
}

export default function StudentDetailPage() {
  const params = useParams({ from: "/students/$studentId" });
  const studentId = BigInt(params.studentId);
  const { data: student, isLoading, isError } = useGetStudent(studentId);
  const { data: courses = [] } = useListCourses();

  if (isLoading) {
    return (
      <div
        className="container mx-auto px-4 md:px-6 py-8 max-w-3xl"
        data-ocid="student.loading_state"
      >
        <Skeleton className="h-8 w-32 mb-6" />
        <Skeleton className="h-48 rounded-xl mb-6" />
        <Skeleton className="h-32 rounded-xl" />
      </div>
    );
  }

  if (isError || !student) {
    return (
      <div
        className="container mx-auto px-4 md:px-6 py-8 max-w-3xl"
        data-ocid="student.error_state"
      >
        <Link
          to="/"
          className="flex items-center gap-2 text-muted-foreground hover:text-primary text-sm mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Students
        </Link>
        <div className="bg-white rounded-xl border border-destructive/30 p-10 text-center">
          <h2 className="font-display text-xl font-bold text-foreground mb-2">
            Student Not Found
          </h2>
          <p className="text-muted-foreground text-sm">
            No student with this ID exists in the system.
          </p>
        </div>
      </div>
    );
  }

  const initials = student.fullName
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const honorLabel = gpaLabel(student.gpa);
  const enrolledCourses = courses.filter((c) => student.courses.includes(c.id));

  return (
    <div className="container mx-auto px-4 md:px-6 py-8 max-w-3xl">
      <Link
        to="/"
        className="flex items-center gap-2 text-muted-foreground hover:text-primary text-sm mb-6 transition-colors"
        data-ocid="student.link"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Students
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Profile Card */}
        <div className="bg-white rounded-xl border border-border shadow-card p-6 md:p-8 mb-5">
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold font-display text-3xl flex-shrink-0">
              {initials}
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">
                    {student.fullName}
                  </h1>
                  <p className="text-muted-foreground text-sm mt-0.5">
                    Student ID: {student.id.toString()}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-2xl font-bold text-primary">
                    {student.gpa.toFixed(2)}
                  </span>
                  <span className="text-xs text-muted-foreground">GPA</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                <span
                  className={`text-xs px-3 py-1 rounded-full font-medium ${DEPT_COLORS[student.department] || "bg-gray-100 text-gray-700"}`}
                >
                  {student.department}
                </span>
                <span className="text-xs px-3 py-1 rounded-full bg-muted text-muted-foreground font-medium">
                  Year {student.year.toString()}
                </span>
                {honorLabel && (
                  <span
                    className={`text-xs px-3 py-1 rounded-full font-medium flex items-center gap-1 ${honorLabel.cls}`}
                  >
                    <Award className="w-3 h-3" />
                    {honorLabel.text}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="grid md:grid-cols-2 gap-5 mb-5">
          <div className="bg-white rounded-xl border border-border shadow-card p-6">
            <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-primary" /> Contact
              Information
            </h2>
            <dl className="space-y-3">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <div>
                  <dt className="text-xs text-muted-foreground">Email</dt>
                  <dd className="text-sm font-medium">{student.email}</dd>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <div>
                  <dt className="text-xs text-muted-foreground">Phone</dt>
                  <dd className="text-sm font-medium">{student.phone}</dd>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <div>
                  <dt className="text-xs text-muted-foreground">
                    Date of Birth
                  </dt>
                  <dd className="text-sm font-medium">
                    {formatDob(student.dob)}
                  </dd>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Building className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <div>
                  <dt className="text-xs text-muted-foreground">Department</dt>
                  <dd className="text-sm font-medium">{student.department}</dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="bg-white rounded-xl border border-border shadow-card p-6">
            <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary" /> Enrolled Courses
            </h2>
            {enrolledCourses.length === 0 ? (
              <p
                className="text-sm text-muted-foreground"
                data-ocid="student.empty_state"
              >
                No courses enrolled.
              </p>
            ) : (
              <ul className="space-y-2">
                {enrolledCourses.map((course) => (
                  <li
                    key={course.id}
                    className="flex items-start gap-3 p-3 rounded-md bg-muted/50"
                  >
                    <span className="text-xs font-mono font-bold text-primary bg-primary/10 px-2 py-0.5 rounded mt-0.5">
                      {course.id}
                    </span>
                    <div>
                      <p className="text-sm font-medium">{course.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {course.credits.toString()} credits ·{" "}
                        {course.department}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
