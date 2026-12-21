import type { components } from "./api/schema";

export type Schemas = components["schemas"];

export type User = Schemas["UserOut"];
export type Space = Schemas["SpaceOut"];
export type Subject = Schemas["SubjectOut"];
export type Chapter = Schemas["ChapterOut"];
export type Topic = Schemas["TopicOut"];
export type Source = Schemas["SourceOut"];
export type StructureNode = Schemas["StructureNode"];
export type Structure = Schemas["StructureOut"];
export type Conversation = Schemas["ConversationOut"];
export type ConversationDetail = Schemas["ConversationDetailOut"];
export type SourceRef = Schemas["SourceRefOut"];
export type Session = Schemas["SessionOut"];
export type Assessment = Schemas["AssessmentOut"];
export type AssessmentDetail = Schemas["AssessmentDetailOut"];
export type Attempt = Schemas["AttemptOut"];
export type Review = Schemas["ReviewOut"];
export type Mistake = Schemas["MistakeOut"];
export type ProgressSummary = Schemas["ProgressSummaryOut"];
export type Activity = Schemas["ActivityOut"];
export type Mastery = Schemas["MasteryOut"];
export type Note = Schemas["NoteOut"];
export type Bookmark = Schemas["BookmarkOut"];
export type QuizQuestion = Schemas["QuizQuestionSchema"];
