/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface StudentRecord {
  Student_ID: string;
  Student_Name: string;
  Gender: 'Male' | 'Female';
  Department: 'CSE' | 'AIML' | 'ECE' | 'EEE' | 'Civil' | 'Mechanical';
  Year: number;
  Section: 'A' | 'B' | 'C';
  Semester: number;
  Subject_Name: string;
  Marks: number; // Final Exam Score (out of 100)
  Attendance_Percentage: number; // Attendance (out of 100)
  Assignment_Marks: number; // Assignment Score (out of 20)
  Internal_Marks: number; // Internal Tests Score (out of 30)
  Total_Calculated_Score: number; // Weighted Score out of 100 (Final Exam * 0.5 + Internals + Assignment)
  Final_Grade: string; // S, A, B, C, D, E, F
  Pass_Fail_Status: 'Pass' | 'Fail';
}

export type Department = 'CSE' | 'AIML' | 'ECE' | 'EEE' | 'Civil' | 'Mechanical';

export interface DataCleaningMetrics {
  rawCount: number;
  cleanedCount: number;
  missingValuesHandled: number;
  duplicatesRemoved: number;
  outliersDetected: number;
  standardizedRecords: number;
}
