import { COURSES_PART_1 } from './coursesPart1.ts';
import { COURSES_PART_2 } from './coursesPart2.ts';
import { COURSES_PART_3 } from './coursesPart3.ts';
import type { PathfinderCourseModule } from './types.ts';

export type {
  CoursePageItem,
  CoursePictureEvidence,
  CourseQuizQuestion,
  PathfinderCourseModule,
} from './types.ts';

export const PATHFINDER_COURSES: PathfinderCourseModule[] = [
  ...COURSES_PART_1,
  ...COURSES_PART_2,
  ...COURSES_PART_3,
];
