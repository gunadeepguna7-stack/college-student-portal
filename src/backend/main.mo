import Text "mo:core/Text";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Map "mo:core/Map";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Student
  type StudentId = Nat;
  type CourseId = Text;

  type Student = {
    id : StudentId;
    fullName : Text;
    department : Text;
    year : Nat;
    email : Text;
    phone : Text;
    dob : Time.Time;
    gpa : Float;
    courses : [CourseId];
  };

  module Student {
    public func compare(student1 : Student, student2 : Student) : Order.Order {
      Nat.compare(student1.id, student2.id);
    };

    public func compareByFullName(student1 : Student, student2 : Student) : Order.Order {
      Text.compare(student1.fullName, student2.fullName);
    };

    public func compareByDepartment(student1 : Student, student2 : Student) : Order.Order {
      Text.compare(student1.department, student2.department);
    };

    public func compareByYear(student1 : Student, student2 : Student) : Order.Order {
      Nat.compare(student1.year, student2.year);
    };
  };

  // Course
  type Course = {
    id : CourseId;
    name : Text;
    credits : Nat;
    department : Text;
  };

  module Course {
    public func compare(course1 : Course, course2 : Course) : Order.Order {
      Text.compare(course1.id, course2.id);
    };

    public func compareByName(course1 : Course, course2 : Course) : Order.Order {
      Text.compare(course1.name, course2.name);
    };

    public func compareByDepartment(course1 : Course, course2 : Course) : Order.Order {
      Text.compare(course1.department, course2.department);
    };
  };

  // User Profile
  public type UserProfile = {
    name : Text;
  };

  let students = Map.empty<StudentId, Student>();
  let courses = Map.empty<CourseId, Course>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Student CRUD - Admin only for write operations
  public shared ({ caller }) func addStudent(student : Student) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add students");
    };
    if (students.containsKey(student.id)) {
      Runtime.trap("Student already exists");
    };
    students.add(student.id, student);
  };

  public shared ({ caller }) func updateStudent(student : Student) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update students");
    };
    if (not students.containsKey(student.id)) {
      Runtime.trap("Student not found");
    };
    students.add(student.id, student);
  };

  public shared ({ caller }) func deleteStudent(studentId : StudentId) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete students");
    };
    if (not students.containsKey(studentId)) {
      Runtime.trap("Student not found");
    };
    students.remove(studentId);
  };

  // Student Read Operations - Public access
  public query func getStudent(studentId : StudentId) : async Student {
    switch (students.get(studentId)) {
      case (null) { Runtime.trap("Student not found") };
      case (?student) { student };
    };
  };

  public query func listStudents() : async [Student] {
    students.values().toArray().sort();
  };

  public query func searchStudentsByName(name : Text) : async [Student] {
    students.values().toArray().filter(func(s) { s.fullName.contains(#text name) }).sort();
  };

  public query func filterStudentsByDepartment(dept : Text) : async [Student] {
    students.values().toArray().filter(func(s) { s.department == dept }).sort();
  };

  public query func filterStudentsByYear(year : Nat) : async [Student] {
    students.values().toArray().filter(func(s) { s.year == year }).sort();
  };

  // Course CRUD - Admin only for write operations
  public shared ({ caller }) func addCourse(course : Course) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add courses");
    };
    if (courses.containsKey(course.id)) {
      Runtime.trap("Course already exists");
    };
    courses.add(course.id, course);
  };

  public shared ({ caller }) func updateCourse(course : Course) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update courses");
    };
    if (not courses.containsKey(course.id)) {
      Runtime.trap("Course not found");
    };
    courses.add(course.id, course);
  };

  public shared ({ caller }) func deleteCourse(courseId : CourseId) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete courses");
    };
    if (not courses.containsKey(courseId)) {
      Runtime.trap("Course not found");
    };
    courses.remove(courseId);
  };

  // Course Read Operations - Public access
  public query func getCourse(courseId : CourseId) : async Course {
    switch (courses.get(courseId)) {
      case (null) { Runtime.trap("Course not found") };
      case (?course) { course };
    };
  };

  public query func listCourses() : async [Course] {
    courses.values().toArray().sort();
  };
};
