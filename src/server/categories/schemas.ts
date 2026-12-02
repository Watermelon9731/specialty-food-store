import { z } from "zod";

export const CategorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  nameEn: z.string().optional().or(z.literal("")),
  image: z.string().optional(),
});

export type CategoryInput = z.infer<typeof CategorySchema>;
