import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  Award,
  BookOpen,
  DatabaseZap,
  Filter,
  Search,
  TrendingUp,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import type { Student } from "../backend";
import { useListStudents, useSeedData } from "../hooks/useQueries";

const DEPARTMENTS = [
  "All",
  "Computer Science",
  "Engineering",
  "Business",
  "Arts",
];
const YEARS = ["All", "1", "2", "3", "4"];

const DEPT_COLORS: Record<string, string> = {
  "Computer Science": "bg-blue-100 text-blue-800 border-blue-200",
  Engineering: "bg-orange-100 text-orange-800 border-orange-200",
  Business: "bg-green-100 text-green-800 border-green-200",
  Arts: "bg-purple-100 text-purple-800 border-purple-200",
};

const SKELETONS = ["s1", "s2", "s3", "s4", "s5", "s6"];

function gpaColor(gpa: number) {
  if (gpa >= 3.7) return "text-emerald-600 font-semibold";
  if (gpa >= 3.0) return "text-blue-600 font-semibold";
  return "text-amber-600 font-semibold";
}

function StudentCard({ student, index }: { student: Student; index: number }) {
  const initials = student.fullName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
    >
      <Link
        to="/students/$studentId"
        params={{ studentId: student.id.toString() }}
        className="block bg-white rounded-lg border border-border shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 p-5 group"
        data-ocid={`students.item.${index + 1}`}
      >
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold font-display text-lg flex-shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                {student.fullName}
              </h3>
              <span className={`text-sm ${gpaColor(student.gpa)}`}>
                GPA {student.gpa.toFixed(2)}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              ID: {student.id.toString()}
            </p>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span
                className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
                  DEPT_COLORS[student.department] ||
                  "bg-gray-100 text-gray-700 border-gray-200"
                }`}
              >
                {student.department}
              </span>
              <span className="text-xs text-muted-foreground">
                Year {student.year.toString()}
              </span>
              <span className="text-xs text-muted-foreground">
                · {student.courses.length} courses
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function StudentsPage() {
  const { data: students = [], isLoading } = useListStudents();
  const seedData = useSeedData();
  const seeded = useRef(false);
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [yearFilter, setYearFilter] = useState("All");

  useEffect(() => {
    if (!isLoading && students.length === 0 && !seeded.current) {
      seeded.current = true;
      seedData.mutate(undefined, {
        onSuccess: () => toast.success("Sample data loaded"),
        onError: () => {},
      });
    }
  }, [isLoading, students.length, seedData.mutate]);

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const matchSearch =
        !search ||
        s.fullName.toLowerCase().includes(search.toLowerCase()) ||
        s.id.toString().includes(search);
      const matchDept = deptFilter === "All" || s.department === deptFilter;
      const matchYear =
        yearFilter === "All" || s.year.toString() === yearFilter;
      return matchSearch && matchDept && matchYear;
    });
  }, [students, search, deptFilter, yearFilter]);

  const stats = useMemo(
    () => ({
      total: students.length,
      avgGpa: students.length
        ? (
            students.reduce((acc, s) => acc + s.gpa, 0) / students.length
          ).toFixed(2)
        : "0.00",
      depts: new Set(students.map((s) => s.department)).size,
      honor: students.filter((s) => s.gpa >= 3.7).length,
    }),
    [students],
  );

  const STAT_ITEMS = [
    {
      label: "Total Students",
      value: stats.total,
      icon: Users,
      color: "text-blue-600",
    },
    {
      label: "Average GPA",
      value: stats.avgGpa,
      icon: TrendingUp,
      color: "text-emerald-600",
    },
    {
      label: "Departments",
      value: stats.depts,
      icon: BookOpen,
      color: "text-orange-600",
    },
    {
      label: "Honor Roll",
      value: stats.honor,
      icon: Award,
      color: "text-purple-600",
    },
  ];

  return (
    <div className="bg-background min-h-screen">
      <div className="relative overflow-hidden">
        <img
          src="/assets/generated/college-hero.dim_1200x400.jpg"
          alt="Westfield University campus"
          className="w-full h-48 md:h-64 object-cover"
        />
        <div className="absolute inset-0 bg-primary/60" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-center px-4">
          <motion.h1
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-3xl md:text-4xl font-bold mb-2"
          >
            Student Directory
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-white/85 text-sm md:text-base"
          >
            Westfield University — Academic Year 2025–2026
          </motion.p>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-6 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {STAT_ITEMS.map(({ label, value, icon: Icon, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="bg-white rounded-lg border border-border shadow-xs p-4"
              data-ocid="stats.card"
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-md bg-muted ${color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className={`text-xl font-bold ${color}`}>{value}</p>
                  <p className="text-xs text-muted-foreground">{label}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or ID…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              data-ocid="students.search_input"
            />
          </div>
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger
              className="w-full sm:w-52"
              data-ocid="students.select"
            >
              <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent>
              {DEPARTMENTS.map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={yearFilter} onValueChange={setYearFilter}>
            <SelectTrigger
              className="w-full sm:w-36"
              data-ocid="students.select"
            >
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent>
              {YEARS.map((y) => (
                <SelectItem key={y} value={y}>
                  {y === "All" ? "All Years" : `Year ${y}`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            {isLoading
              ? "Loading…"
              : `Showing ${filtered.length} of ${students.length} students`}
          </p>
          {(search || deptFilter !== "All" || yearFilter !== "All") && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch("");
                setDeptFilter("All");
                setYearFilter("All");
              }}
              data-ocid="students.button"
            >
              Clear filters
            </Button>
          )}
        </div>

        {isLoading || seedData.isPending ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            data-ocid="students.loading_state"
          >
            {SKELETONS.map((k) => (
              <Skeleton key={k} className="h-28 rounded-lg" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div
            className="text-center py-20 bg-white rounded-lg border border-border"
            data-ocid="students.empty_state"
          >
            <DatabaseZap className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <h3 className="font-semibold text-foreground mb-1">
              No students found
            </h3>
            <p className="text-sm text-muted-foreground">
              Try adjusting your search or filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((student, i) => (
              <StudentCard
                key={student.id.toString()}
                student={student}
                index={i}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
