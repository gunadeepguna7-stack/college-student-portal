import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "@tanstack/react-router";
import { BookOpen, Loader2, Pencil, Plus, Trash2, Users } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Course, Student } from "../backend";
import {
  useAddCourse,
  useAddStudent,
  useDeleteCourse,
  useDeleteStudent,
  useIsAdmin,
  useListCourses,
  useListStudents,
  useUpdateCourse,
  useUpdateStudent,
} from "../hooks/useQueries";

const EMPTY_STUDENT: Omit<Student, "id"> = {
  fullName: "",
  email: "",
  phone: "",
  department: "",
  year: BigInt(1),
  gpa: 0.0,
  dob: BigInt(0),
  courses: [],
};

const EMPTY_COURSE: Course = {
  id: "",
  name: "",
  department: "",
  credits: BigInt(3),
};

const ADMIN_SKELETONS = ["as1", "as2", "as3", "as4", "as5"];

type StudentFormState = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  year: string;
  gpa: string;
  dob: string;
  courses: string;
};

function StudentForm({
  initial,
  onSubmit,
  isPending,
}: {
  initial: Partial<Student>;
  onSubmit: (s: Student) => void;
  isPending: boolean;
}) {
  const [form, setForm] = useState<StudentFormState>({
    id: initial.id?.toString() ?? "",
    fullName: initial.fullName ?? "",
    email: initial.email ?? "",
    phone: initial.phone ?? "",
    department: initial.department ?? "",
    year: initial.year?.toString() ?? "1",
    gpa: initial.gpa?.toString() ?? "0.0",
    dob: initial.dob
      ? new Date(Number(initial.dob) / 1_000_000).toISOString().slice(0, 10)
      : "",
    courses: initial.courses?.join(", ") ?? "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      id: BigInt(form.id),
      fullName: form.fullName,
      email: form.email,
      phone: form.phone,
      department: form.department,
      year: BigInt(form.year),
      gpa: Number.parseFloat(form.gpa),
      dob: form.dob
        ? BigInt(new Date(form.dob).getTime() * 1_000_000)
        : BigInt(0),
      courses: form.courses
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
    });
  };

  const STUDENT_FIELDS: {
    key: keyof StudentFormState;
    label: string;
    type: string;
    placeholder: string;
  }[] = [
    { key: "id", label: "Student ID", type: "number", placeholder: "1001" },
    {
      key: "fullName",
      label: "Full Name",
      type: "text",
      placeholder: "Jane Doe",
    },
    {
      key: "email",
      label: "Email",
      type: "email",
      placeholder: "jane@university.edu",
    },
    { key: "phone", label: "Phone", type: "text", placeholder: "+1-555-0000" },
    {
      key: "department",
      label: "Department",
      type: "text",
      placeholder: "Computer Science",
    },
    { key: "year", label: "Year", type: "number", placeholder: "1" },
    { key: "gpa", label: "GPA", type: "number", placeholder: "3.50" },
    { key: "dob", label: "Date of Birth", type: "date", placeholder: "" },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        {STUDENT_FIELDS.map(({ key, label, type, placeholder }) => (
          <div key={key}>
            <Label className="text-xs font-medium text-muted-foreground mb-1 block">
              {label}
            </Label>
            <Input
              type={type}
              value={form[key]}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, [key]: e.target.value }))
              }
              placeholder={placeholder}
              className="h-9"
              data-ocid="student_form.input"
            />
          </div>
        ))}
      </div>
      <div>
        <Label className="text-xs font-medium text-muted-foreground mb-1 block">
          Course IDs (comma-separated)
        </Label>
        <Input
          value={form.courses}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, courses: e.target.value }))
          }
          placeholder="CS101, ENG201"
          className="h-9"
          data-ocid="student_form.input"
        />
      </div>
      <DialogFooter className="mt-4">
        <Button
          type="submit"
          disabled={isPending}
          data-ocid="student_form.submit_button"
        >
          {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Save Student
        </Button>
      </DialogFooter>
    </form>
  );
}

type CourseFormState = {
  id: string;
  name: string;
  department: string;
  credits: string;
};

const COURSE_FIELDS: {
  key: keyof CourseFormState;
  label: string;
  placeholder: string;
}[] = [
  { key: "id", label: "Course ID", placeholder: "CS101" },
  { key: "name", label: "Course Name", placeholder: "Intro to CS" },
  { key: "department", label: "Department", placeholder: "Computer Science" },
  { key: "credits", label: "Credits", placeholder: "3" },
];

function CourseForm({
  initial,
  onSubmit,
  isPending,
}: {
  initial: Partial<Course>;
  onSubmit: (c: Course) => void;
  isPending: boolean;
}) {
  const [form, setForm] = useState<CourseFormState>({
    id: initial.id ?? "",
    name: initial.name ?? "",
    department: initial.department ?? "",
    credits: initial.credits?.toString() ?? "3",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      id: form.id,
      name: form.name,
      department: form.department,
      credits: BigInt(form.credits),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {COURSE_FIELDS.map(({ key, label, placeholder }) => (
        <div key={key}>
          <Label className="text-xs font-medium text-muted-foreground mb-1 block">
            {label}
          </Label>
          <Input
            value={form[key]}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, [key]: e.target.value }))
            }
            placeholder={placeholder}
            className="h-9"
            data-ocid="course_form.input"
          />
        </div>
      ))}
      <DialogFooter className="mt-2">
        <Button
          type="submit"
          disabled={isPending}
          data-ocid="course_form.submit_button"
        >
          {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Save Course
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin();
  const { data: students = [], isLoading: studentsLoading } = useListStudents();
  const { data: courses = [], isLoading: coursesLoading } = useListCourses();
  const addStudent = useAddStudent();
  const updateStudent = useUpdateStudent();
  const deleteStudent = useDeleteStudent();
  const addCourse = useAddCourse();
  const updateCourse = useUpdateCourse();
  const deleteCourse = useDeleteCourse();

  const [studentDialogOpen, setStudentDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [courseDialogOpen, setCourseDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  if (adminLoading) {
    return (
      <div
        className="container mx-auto px-4 py-12"
        data-ocid="admin.loading_state"
      >
        <Skeleton className="h-10 w-64 mb-6" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div
        className="container mx-auto px-4 py-12 text-center"
        data-ocid="admin.error_state"
      >
        <h2 className="font-display text-2xl font-bold mb-3">Access Denied</h2>
        <p className="text-muted-foreground mb-6">
          You need admin privileges to view this page.
        </p>
        <Button
          onClick={() => navigate({ to: "/admin/login" })}
          data-ocid="admin.primary_button"
        >
          Sign In as Admin
        </Button>
      </div>
    );
  }

  const handleSaveStudent = (student: Student) => {
    const mutation = editingStudent ? updateStudent : addStudent;
    mutation.mutate(student, {
      onSuccess: () => {
        toast.success(editingStudent ? "Student updated" : "Student added");
        setStudentDialogOpen(false);
        setEditingStudent(null);
      },
      onError: () => toast.error("Operation failed"),
    });
  };

  const handleSaveCourse = (course: Course) => {
    const mutation = editingCourse ? updateCourse : addCourse;
    mutation.mutate(course, {
      onSuccess: () => {
        toast.success(editingCourse ? "Course updated" : "Course added");
        setCourseDialogOpen(false);
        setEditingCourse(null);
      },
      onError: () => toast.error("Operation failed"),
    });
  };

  return (
    <div className="container mx-auto px-4 md:px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Manage students and courses
            </p>
          </div>
        </div>

        <Tabs defaultValue="students">
          <TabsList className="mb-6" data-ocid="admin.tab">
            <TabsTrigger
              value="students"
              className="gap-2"
              data-ocid="admin.tab"
            >
              <Users className="w-4 h-4" /> Students ({students.length})
            </TabsTrigger>
            <TabsTrigger
              value="courses"
              className="gap-2"
              data-ocid="admin.tab"
            >
              <BookOpen className="w-4 h-4" /> Courses ({courses.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="students">
            <div className="bg-white rounded-xl border border-border shadow-card overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                <h2 className="font-semibold text-sm">All Students</h2>
                <Dialog
                  open={studentDialogOpen}
                  onOpenChange={(open) => {
                    setStudentDialogOpen(open);
                    if (!open) setEditingStudent(null);
                  }}
                >
                  <DialogTrigger asChild>
                    <Button
                      size="sm"
                      className="gap-1"
                      data-ocid="students.open_modal_button"
                    >
                      <Plus className="w-4 h-4" /> Add Student
                    </Button>
                  </DialogTrigger>
                  <DialogContent
                    className="max-w-lg"
                    data-ocid="students.dialog"
                  >
                    <DialogHeader>
                      <DialogTitle>
                        {editingStudent ? "Edit Student" : "Add New Student"}
                      </DialogTitle>
                    </DialogHeader>
                    <StudentForm
                      initial={editingStudent ?? EMPTY_STUDENT}
                      onSubmit={handleSaveStudent}
                      isPending={
                        addStudent.isPending || updateStudent.isPending
                      }
                    />
                  </DialogContent>
                </Dialog>
              </div>
              {studentsLoading ? (
                <div
                  className="p-4 space-y-2"
                  data-ocid="students.loading_state"
                >
                  {ADMIN_SKELETONS.map((k) => (
                    <Skeleton key={k} className="h-10" />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table data-ocid="students.table">
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        <TableHead className="font-semibold text-xs">
                          ID
                        </TableHead>
                        <TableHead className="font-semibold text-xs">
                          Name
                        </TableHead>
                        <TableHead className="font-semibold text-xs hidden md:table-cell">
                          Department
                        </TableHead>
                        <TableHead className="font-semibold text-xs hidden sm:table-cell">
                          Year
                        </TableHead>
                        <TableHead className="font-semibold text-xs">
                          GPA
                        </TableHead>
                        <TableHead className="font-semibold text-xs w-24">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={6}
                            className="text-center text-muted-foreground text-sm py-10"
                            data-ocid="students.empty_state"
                          >
                            No students found.
                          </TableCell>
                        </TableRow>
                      ) : (
                        students.map((student, i) => (
                          <TableRow
                            key={student.id.toString()}
                            className="hover:bg-muted/20"
                            data-ocid={`students.row.${i + 1}`}
                          >
                            <TableCell className="text-xs font-mono text-muted-foreground">
                              {student.id.toString()}
                            </TableCell>
                            <TableCell className="font-medium text-sm">
                              {student.fullName}
                            </TableCell>
                            <TableCell className="hidden md:table-cell">
                              <Badge variant="secondary" className="text-xs">
                                {student.department}
                              </Badge>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell text-sm">
                              {student.year.toString()}
                            </TableCell>
                            <TableCell className="text-sm font-semibold text-primary">
                              {student.gpa.toFixed(2)}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7 hover:text-primary"
                                  onClick={() => {
                                    setEditingStudent(student);
                                    setStudentDialogOpen(true);
                                  }}
                                  data-ocid={`students.edit_button.${i + 1}`}
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </Button>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-7 w-7 hover:text-destructive"
                                      data-ocid={`students.delete_button.${i + 1}`}
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent data-ocid="students.dialog">
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>
                                        Delete Student
                                      </AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Are you sure you want to delete{" "}
                                        <strong>{student.fullName}</strong>?
                                        This cannot be undone.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel data-ocid="students.cancel_button">
                                        Cancel
                                      </AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() =>
                                          deleteStudent.mutate(student.id, {
                                            onSuccess: () =>
                                              toast.success("Student deleted"),
                                            onError: () =>
                                              toast.error("Delete failed"),
                                          })
                                        }
                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                        data-ocid="students.confirm_button"
                                      >
                                        Delete
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="courses">
            <div className="bg-white rounded-xl border border-border shadow-card overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                <h2 className="font-semibold text-sm">All Courses</h2>
                <Dialog
                  open={courseDialogOpen}
                  onOpenChange={(open) => {
                    setCourseDialogOpen(open);
                    if (!open) setEditingCourse(null);
                  }}
                >
                  <DialogTrigger asChild>
                    <Button
                      size="sm"
                      className="gap-1"
                      data-ocid="courses.open_modal_button"
                    >
                      <Plus className="w-4 h-4" /> Add Course
                    </Button>
                  </DialogTrigger>
                  <DialogContent data-ocid="courses.dialog">
                    <DialogHeader>
                      <DialogTitle>
                        {editingCourse ? "Edit Course" : "Add New Course"}
                      </DialogTitle>
                    </DialogHeader>
                    <CourseForm
                      initial={editingCourse ?? EMPTY_COURSE}
                      onSubmit={handleSaveCourse}
                      isPending={addCourse.isPending || updateCourse.isPending}
                    />
                  </DialogContent>
                </Dialog>
              </div>
              {coursesLoading ? (
                <div
                  className="p-4 space-y-2"
                  data-ocid="courses.loading_state"
                >
                  {ADMIN_SKELETONS.map((k) => (
                    <Skeleton key={k} className="h-10" />
                  ))}
                </div>
              ) : (
                <Table data-ocid="courses.table">
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead className="font-semibold text-xs">
                        ID
                      </TableHead>
                      <TableHead className="font-semibold text-xs">
                        Course Name
                      </TableHead>
                      <TableHead className="font-semibold text-xs hidden md:table-cell">
                        Department
                      </TableHead>
                      <TableHead className="font-semibold text-xs">
                        Credits
                      </TableHead>
                      <TableHead className="font-semibold text-xs w-24">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {courses.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={5}
                          className="text-center text-muted-foreground text-sm py-10"
                          data-ocid="courses.empty_state"
                        >
                          No courses found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      courses.map((course, i) => (
                        <TableRow
                          key={course.id}
                          className="hover:bg-muted/20"
                          data-ocid={`courses.row.${i + 1}`}
                        >
                          <TableCell className="text-xs font-mono font-bold text-primary">
                            {course.id}
                          </TableCell>
                          <TableCell className="font-medium text-sm">
                            {course.name}
                          </TableCell>
                          <TableCell className="hidden md:table-cell">
                            <Badge variant="secondary" className="text-xs">
                              {course.department}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm">
                            {course.credits.toString()}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 hover:text-primary"
                                onClick={() => {
                                  setEditingCourse(course);
                                  setCourseDialogOpen(true);
                                }}
                                data-ocid={`courses.edit_button.${i + 1}`}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-7 w-7 hover:text-destructive"
                                    data-ocid={`courses.delete_button.${i + 1}`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent data-ocid="courses.dialog">
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>
                                      Delete Course
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure you want to delete{" "}
                                      <strong>{course.name}</strong>?
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel data-ocid="courses.cancel_button">
                                      Cancel
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() =>
                                        deleteCourse.mutate(course.id, {
                                          onSuccess: () =>
                                            toast.success("Course deleted"),
                                          onError: () =>
                                            toast.error("Delete failed"),
                                        })
                                      }
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                      data-ocid="courses.confirm_button"
                                    >
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}
