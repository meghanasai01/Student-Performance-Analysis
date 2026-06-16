/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { StudentRecord, DataCleaningMetrics } from './types';

// Seeded random number generator for reproducible datasets
class SeededRandom {
  private seed: number;

  constructor(seed: number = 42) {
    this.seed = seed;
  }

  // LCG random generator
  next(): number {
    this.seed = (this.seed * 1664525 + 1013904223) % 4294967296;
    return this.seed / 4294967296;
  }

  // Float within range
  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  // Integer within range
  intRange(min: number, max: number): number {
    return Math.floor(this.range(min, max + 1));
  }

  // Pick random element from array
  pick<T>(arr: T[] | readonly T[]): T {
    return arr[Math.floor(this.range(0, arr.length))];
  }
}

const FIRST_NAMES_MALE = [
  "Aarav", "Kabir", "Rohan", "Aditya", "Rahul", "Vijay", "Amit", "Karan", 
  "Siddharth", "Arjun", "Sai", "Vikram", "Pranav", "Nikhil", "Manish", 
  "Rajesh", "Vivek", "Sandeep", "Abhishek", "Deepak", "Yash", "Dev", "Anuj", "Varun"
];

const FIRST_NAMES_FEMALE = [
  "Ananya", "Diya", "Priya", "Ishita", "Sneha", "Kavya", "Aishwarya", "Shruti", 
  "Meera", "Neha", "Riya", "Aditi", "Pooja", "Harini", "Swati", "Divya", 
  "Amrita", "Snehal", "Nisha", "Shreya", "Kriti", "Kiran", "Meenakshi", "Tanvi"
];

const LAST_NAMES = [
  "Sharma", "Patel", "Iyer", "Das", "Reddy", "Nair", "Joshi", "Sen", "Gupta", 
  "Kumar", "Choudhury", "Verma", "Rao", "Pillai", "Deshmukh", "Singh", "Mehta", 
  "Bose", "Kulkarni", "Mishra", "Pande", "Chatterjee", "Shetty", "Gowda"
];

const DEPARTMENTS = ['CSE', 'AIML', 'ECE', 'EEE', 'Civil', 'Mechanical'] as const;

const SUBJECTS_BY_DEPT = {
  CSE: ["Data Structures & Algorithms", "Operating Systems", "Database Management", "Compiler Design", "Web Technologies"],
  AIML: ["Artificial Intelligence", "Machine Learning", "Neural Networks & Deep Learning", "Natural Language Processing", "Computer Vision"],
  ECE: ["Microprocessors", "Digital Signal Processing", "Analog Communications", "VLSI Design", "Embedded Systems"],
  EEE: ["Power System Analysis", "Control Systems", "Electrical Machines", "Power Electronics", "Renewable Energy"],
  Civil: ["Structural Analysis", "Hydraulic Engineering", "Geotechnical Engineering", "Transportation Infra", "Concrete Technology"],
  Mechanical: ["Thermodynamics", "Theory of Machines", "Fluid Mechanics", "Computer Aided Design", "Manufacturing Processes"]
};

const COMMON_SUBJECTS = [
  "Engineering Mathematics", "Physics for Engineers", "Technical English", "Environmental Studies"
];

export function generateRawDataset(seed: number = 101): any[] {
  const rng = new SeededRandom(seed);
  const rawList: any[] = [];
  const count = 1050; // Extra records to leave room for duplicates and deletion

  for (let i = 1; i <= count; i++) {
    const studentNum = 1000 + i;
    const studentId = `STU${studentNum}`;

    const gender = rng.next() > 0.52 ? 'Male' : 'Female';
    const firstName = gender === 'Male' ? rng.pick(FIRST_NAMES_MALE) : rng.pick(FIRST_NAMES_FEMALE);
    const lastName = rng.pick(LAST_NAMES);
    const fullName = `${firstName} ${lastName}`;

    const dept = rng.pick(DEPARTMENTS) as 'CSE' | 'AIML' | 'ECE' | 'EEE' | 'Civil' | 'Mechanical';
    const year = rng.intRange(1, 4);
    const section = rng.pick(['A', 'B', 'C'] as const);
    
    // Semester based on Year
    const semester = (year * 2) - rng.intRange(0, 1);

    // Pick a subject (common subjects in Year 1, Core in Year 2-4)
    let subjectName = "";
    if (year === 1) {
      subjectName = rng.pick(COMMON_SUBJECTS);
    } else {
      subjectName = rng.pick(SUBJECTS_BY_DEPT[dept]);
    }

    // Attendance core profile (mostly clustered center 78-95)
    // Create correlations: AIML/CSE has slightly higher attendance, Mechanical/EEE has slightly more low-attendance students
    let attBase = rng.range(65, 96);
    if (dept === 'AIML' || dept === 'CSE') attBase += rng.range(2, 6);
    if (dept === 'EEE' || dept === 'Mechanical') attBase -= rng.range(3, 8);
    // Boundary check
    let attendance = Math.min(100, Math.max(15, parseFloat(attBase.toFixed(1))));

    // Marks correlation with Attendance (High attendance -> High examination score)
    let finalExamBase = 35 + (attendance * 0.55) + rng.range(-15, 12);
    // Caps
    let finalExamMarks = Math.min(100, Math.max(0, Math.round(finalExamBase)));

    // Assignments out of 20 (fairly correlated with attendance and marks)
    let assignBase = (attendance / 100) * 16 + rng.range(0, 4);
    let assignmentMarks = Math.min(20, Math.max(0, Math.round(assignBase)));

    // Internals out of 30 (correlated with attendance and assignments)
    let internalBase = (attendance / 100) * 22 + rng.range(1, 8);
    let internalMarks = Math.min(30, Math.max(0, Math.round(internalBase)));

    rawList.push({
      Student_ID: studentId,
      Student_Name: fullName,
      Gender: gender,
      Department: dept,
      Year: year,
      Section: section,
      Semester: semester,
      Subject_Name: subjectName,
      Marks: finalExamMarks,
      Attendance_Percentage: attendance,
      Assignment_Marks: assignmentMarks,
      Internal_Marks: internalMarks
    });
  }

  // INTRODUCE DATA DIRTYING ANOMALIES FOR THE LESSON:
  // 1. Missing Values in ~25 rows
  for (let idx = 10; idx < 1000; idx += 40) {
    const r = rng.next();
    if (r < 0.33) {
      rawList[idx].Marks = null; // Missing final exam marks
    } else if (r < 0.66) {
      rawList[idx].Attendance_Percentage = null; // Missing attendance
    } else {
      rawList[idx].Assignment_Marks = null; // Missing assignments
    }
  }

  // 2. Duplicate rows (~12 duplicate records)
  const dupIndices = [45, 87, 120, 215, 340, 412, 580, 690, 770, 830, 915, 962];
  dupIndices.forEach(idx => {
    if (rawList[idx]) {
      // Create exact duplicates
      rawList.push({ ...rawList[idx] });
    }
  });

  // 3. Outlier anomalies (unrealistic values due to key typos)
  // E.g. Marks = 150 (max 100), Attendance = -15 (negative), Assignment = 99 (max 20)
  if (rawList[101]) rawList[101].Marks = 155; // Impossible marks
  if (rawList[202]) rawList[202].Attendance_Percentage = -12.5; // Impossible attendance
  if (rawList[303]) rawList[303].Assignment_Marks = 95; // Impossible assignments
  if (rawList[404]) rawList[404].Internal_Marks = -5; // Negative internals
  if (rawList[505]) rawList[505].Marks = 0; // Outlier: absolute zero
  if (rawList[606]) rawList[606].Attendance_Percentage = 180; // Impossible attendance

  // 4. Standardization variations (letter casings and trailing spaces)
  for (let idx = 0; idx < rawList.length; idx += 15) {
    const item = rawList[idx];
    if (!item) continue;
    
    // Gender variations
    const genR = rng.next();
    if (genR < 0.3) {
      item.Gender = item.Gender === 'Male' ? 'male' : 'FEMALE';
    } else if (genR < 0.5) {
      item.Gender = item.Gender === 'Male' ? 'M' : 'F';
    }

    // Department spelling variations
    const deptR = rng.next();
    if (deptR < 0.4) {
      item.Department = `${item.Department}  `; // Trailing whitespace
    } else if (deptR < 0.6) {
      item.Department = item.Department.toLowerCase(); // Lowercase depts
    }
  }

  return rawList;
}

export function cleanAndValidateDataset(rawList: any[]): { 
  cleanedList: StudentRecord[]; 
  metrics: DataCleaningMetrics;
  cleaningLogs: string[];
} {
  const cleanedList: StudentRecord[] = [];
  const cleaningLogs: string[] = [];
  
  let missingValuesHandled = 0;
  let duplicatesRemoved = 0;
  let outliersDetected = 0;
  let standardizedRecords = 0;

  // Track duplicates based on Unique Key: Student_ID + Subject_Name
  const seenKeys = new Set<string>();

  rawList.forEach((rawItem, idx) => {
    // 1. DUPLICATE REMOVAL
    const id = rawItem.Student_ID || `STU${1000 + idx}`;
    const subject = rawItem.Subject_Name || "Unknown Subject";
    const dupKey = `${id}-${subject}`;

    if (seenKeys.has(dupKey)) {
      duplicatesRemoved++;
      cleaningLogs.push(`[Duplicate Deleted] Removed identical row for Student ${id} enrolled in "${subject}".`);
      return; // Skip this item
    }
    seenKeys.add(dupKey);

    // Clone item to avoid modifying the original list
    const item = { ...rawItem };

    // 2. STANDARDIZATION & DATA TYPE CONVERSION
    let stdNeeded = false;
    
    // Clean Student ID
    if (typeof item.Student_ID === 'string') {
      item.Student_ID = item.Student_ID.trim().toUpperCase();
    }

    // Standardize Gender (m/M/male -> Male, f/F/FEMALE -> Female)
    if (typeof item.Gender === 'string') {
      const g = item.Gender.trim().toLowerCase();
      if (g.startsWith('m')) {
        if (item.Gender !== 'Male') {
          item.Gender = 'Male';
          stdNeeded = true;
        }
      } else if (g.startsWith('f')) {
        if (item.Gender !== 'Female') {
          item.Gender = 'Female';
          stdNeeded = true;
        }
      } else {
        item.Gender = 'Male'; // Fallback default
        stdNeeded = true;
      }
    }

    // Standardize Department (lower, space -> standardized string)
    if (typeof item.Department === 'string') {
      const d = item.Department.trim().toUpperCase() as any;
      const validDepts = ['CSE', 'AIML', 'ECE', 'EEE', 'Civil', 'Mechanical'];
      if (validDepts.includes(d)) {
        if (item.Department !== d) {
          item.Department = d;
          stdNeeded = true;
        }
      } else {
        item.Department = 'CSE'; // Fallback
        stdNeeded = true;
      }
    }

    if (stdNeeded) {
      standardizedRecords++;
    }

    // 3. OUTLIER DETECTION AND CORRECTION
    let outlierFound = false;

    // Check Marks (0-100)
    let marksVal = item.Marks;
    if (marksVal !== null && marksVal !== undefined) {
      if (marksVal > 100) {
        marksVal = 100; // Cap at 100
        outlierFound = true;
        cleaningLogs.push(`[Outlier Restored] Student ${id}'s final marks were out of bounds (${rawItem.Marks}). Scaled down to max 100.`);
      } else if (marksVal < 0) {
        marksVal = 0; // Floor at 0
        outlierFound = true;
        cleaningLogs.push(`[Outlier Restored] Student ${id}'s final marks were negative (${rawItem.Marks}). Bound to 0.`);
      }
    }

    // Check Attendance (0-100)
    let attVal = item.Attendance_Percentage;
    if (attVal !== null && attVal !== undefined) {
      if (attVal > 100) {
        attVal = 100;
        outlierFound = true;
        cleaningLogs.push(`[Outlier Restored] Student ${id}'s attendance percentage was abnormal (${rawItem.Attendance_Percentage}%). Capped at 100%.`);
      } else if (attVal < 0) {
        attVal = 75.0; // Reset to standard pass threshold
        outlierFound = true;
        cleaningLogs.push(`[Outlier Restored] Student ${id}'s attendance was negative (${rawItem.Attendance_Percentage}%). Imputed with average 75.0%.`);
      }
    }

    // Check Assignments (0-20)
    let assignVal = item.Assignment_Marks;
    if (assignVal !== null && assignVal !== undefined) {
      if (assignVal > 20) {
        assignVal = 20; // Cap
        outlierFound = true;
        cleaningLogs.push(`[Outlier Restored] Student ${id}'s assignment score was out of bounds (${rawItem.Assignment_Marks}/20). Capped at 20.`);
      } else if (assignVal < 0) {
        assignVal = 0;
        outlierFound = true;
        cleaningLogs.push(`[Outlier Restored] Student ${id}'s assignment score was negative. Reset to 0.`);
      }
    }

    // Check Internals (0-30)
    let internalVal = item.Internal_Marks;
    if (internalVal !== null && internalVal !== undefined) {
      if (internalVal > 30) {
        internalVal = 30; // Cap
        outlierFound = true;
        cleaningLogs.push(`[Outlier Restored] Student ${id}'s internal marks exceeded allowable bounds (${rawItem.Internal_Marks}/30). Capped at 30.`);
      } else if (internalVal < 0) {
        internalVal = 0;
        outlierFound = true;
        cleaningLogs.push(`[Outlier Restored] Student ${id}'s internal marks were negative. Reset to 0.`);
      }
    }

    if (outlierFound) {
      outliersDetected++;
    }

    // 4. MISSING VALUES IMPUTATION
    let missingFound = false;

    // Impute missing external exam marks using calculated correlations
    if (marksVal === null || marksVal === undefined) {
      // Predict exam marks based on attendance or assignments
      const attendanceFactor = (attVal ?? 80) / 100;
      marksVal = Math.round(35 + (attendanceFactor * 55));
      missingFound = true;
      cleaningLogs.push(`[Missing Value Imputed] Student ${id}'s Final Exam marks were missing. Predicted value of ${marksVal} using average attendance correlation.`);
    }

    // Impute missing attendance
    if (attVal === null || attVal === undefined) {
      // Predict attendance based on exam marks
      const marksFactor = marksVal / 100;
      attVal = parseFloat((55 + (marksFactor * 35)).toFixed(1));
      missingFound = true;
      cleaningLogs.push(`[Missing Value Imputed] Student ${id}'s Attendance was missing. Predicted attendance as ${attVal}% using exam score correlation.`);
    }

    // Impute missing assignments
    if (assignVal === null || assignVal === undefined) {
      assignVal = Math.round((attVal / 100) * 16);
      missingFound = true;
      cleaningLogs.push(`[Missing Value Imputed] Student ${id}'s Assignment marks were missing. Defaulted to ${assignVal}/20 based on attendance.`);
    }

    // Impute missing internals
    if (internalVal === null || internalVal === undefined) {
      internalVal = Math.round((attVal / 100) * 20);
      missingFound = true;
      cleaningLogs.push(`[Missing Value Imputed] Student ${id}'s Internal marks were missing. Defaulted to ${internalVal}/30 based on attendance.`);
    }

    if (missingFound) {
      missingValuesHandled++;
    }

    // 5. CALCULATE COMPOSITE METRICS
    // Weighted Total Score is: Final Exam Marks (Marks) scaled to 50% weight + Assignments (20% weight) + Internals (30% weight)
    // Formula weight: Final Exam Marks are /100, we scale to 50. Internal is out of 30. Assignment is out of 20.
    // Max Score = (100 * 0.5) + 30 + 20 = 100
    const totalCalculatedScore = parseFloat(((marksVal * 0.5) + internalVal + assignVal).toFixed(1));

    // Determine Final Grade
    let grade = 'F';
    if (totalCalculatedScore >= 90) grade = 'S';
    else if (totalCalculatedScore >= 80) grade = 'A';
    else if (totalCalculatedScore >= 70) grade = 'B';
    else if (totalCalculatedScore >= 60) grade = 'C';
    else if (totalCalculatedScore >= 50) grade = 'D';
    else if (totalCalculatedScore >= 40) grade = 'E';
    else grade = 'F';

    // Academic regulation: If attendance is below 40% (critical condonation limit), the student is automatically graded 'F' (Fail)
    if (attVal < 40 && grade !== 'F') {
      grade = 'F';
      cleaningLogs.push(`[Regulation Penalty] Student ${id}'s total calculations qualified for Passing, but attendance was critically low (${attVal}%). Graded as F (Fail) per college rules.`);
    }

    const passFailStatus = (grade !== 'F' && totalCalculatedScore >= 40) ? 'Pass' : 'Fail';

    cleanedList.push({
      Student_ID: id,
      Student_Name: item.Student_Name,
      Gender: item.Gender as any,
      Department: item.Department as any,
      Year: Number(item.Year),
      Section: item.Section as any,
      Semester: Number(item.Semester),
      Subject_Name: item.Subject_Name,
      Marks: marksVal,
      Attendance_Percentage: attVal,
      Assignment_Marks: assignVal,
      Internal_Marks: internalVal,
      Total_Calculated_Score: totalCalculatedScore,
      Final_Grade: grade,
      Pass_Fail_Status: passFailStatus
    });
  }
  );

  // Take the first 1000 items to fit the requirement perfectly
  const clippedList = cleanedList.slice(0, 1000);

  const metrics: DataCleaningMetrics = {
    rawCount: rawList.length,
    cleanedCount: clippedList.length,
    missingValuesHandled,
    duplicatesRemoved: duplicatesRemoved + (cleanedList.length > 1000 ? cleanedList.length - 1000 : 0),
    outliersDetected,
    standardizedRecords
  };

  return {
    cleanedList: clippedList,
    metrics,
    cleaningLogs: cleaningLogs.slice(0, 50) // Show up to 50 descriptive entries in the log
  };
}

export function convertToCSV(records: any[]): string {
  const headers = Object.keys(records[0]).join(',');
  const rows = records.map(row => {
    return Object.values(row).map(value => {
      if (typeof value === 'string') {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value === null ? '' : value;
    }).join(',');
  });
  return [headers, ...rows].join('\n');
}
