export interface CoursePictureEvidence {
  url: string;
  captionEn: string;
  captionAm: string;
}

export interface CoursePageItem {
  pageNumber: number;
  moduleEn: string;
  moduleAm: string;
  titleEn: string;
  titleAm: string;
  bodyEn: string;
  bodyAm: string;
  takeawayEn: string;
  takeawayAm: string;
  scriptureRefEn?: string;
  scriptureRefAm?: string;
  evidenceIndex?: number;
}

export interface CourseQuizQuestion {
  id: string;
  questionEn: string;
  questionAm: string;
  optionsEn: string[];
  optionsAm: string[];
  correctIndex: number;
  explanationEn: string;
  explanationAm: string;
}

export interface PathfinderCourseModule {
  id: string;
  categoryEn: string;
  categoryAm: string;
  titleEn: string;
  titleAm: string;
  subtitleEn: string;
  subtitleAm: string;
  summaryEn: string;
  summaryAm: string;
  scriptureRefEn: string;
  scriptureRefAm: string;
  scriptureTextEn: string;
  scriptureTextAm: string;
  keyPointsEn: string[];
  keyPointsAm: string[];
  mandatoryRulesEn?: string[];
  mandatoryRulesAm?: string[];
  pictureEvidences: CoursePictureEvidence[];
  pages: CoursePageItem[];
  quiz: CourseQuizQuestion[];
}
