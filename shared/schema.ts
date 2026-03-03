import { z } from "zod";

export const mentorritFormSchema = z.object({
  naamMentor: z.string().max(200).optional().default(""),
  naamChauffeur: z.string().max(200).optional().default(""),
  ritnummer: z.string().max(200).optional().default(""),
  inladen: z.string().max(5000).optional().default(""),
  rijdenvaardigheid: z.string().max(5000).optional().default(""),
  navigeren: z.string().max(5000).optional().default(""),
  bezorgen: z.string().max(5000).optional().default(""),
  aandachtspunten: z.string().max(5000).optional().default(""),
  feedbackMentor: z.string().max(5000).optional().default(""),
  extra: z.string().max(5000).optional().default(""),
});

export type MentorritForm = z.infer<typeof mentorritFormSchema>;
