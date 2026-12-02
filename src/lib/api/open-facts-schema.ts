import { z } from 'zod';

const nullableString = z.string().nullish().catch(null);
const tagList = z.array(z.string()).nullish().catch(null);
const numeric = z.union([z.number(), z.string()]).nullish().catch(null);

export const openFactsProductSchema = z.object({
  code: z.string().optional(),
  product_name: nullableString,
  product_name_tr: nullableString,
  product_name_en: nullableString,
  brands: nullableString,
  image_front_url: nullableString,
  ingredients_text: nullableString,
  ingredients_text_tr: nullableString,
  ingredients_text_en: nullableString,
  ingredients_tags: tagList,
  allergens_tags: tagList,
  traces_tags: tagList,
  additives_tags: tagList,
  labels_tags: tagList,
  nova_group: numeric,
  nutriscore_grade: nullableString,
});

export type OpenFactsProduct = z.infer<typeof openFactsProductSchema>;

export const openFactsResponseSchema = z.object({
  status: z.union([z.literal(0), z.literal(1), z.number()]),
  product: openFactsProductSchema.optional(),
});

export type OpenFactsResponse = z.infer<typeof openFactsResponseSchema>;

export const OPEN_FACTS_FIELDS = [
  'code',
  'product_name',
  'product_name_tr',
  'product_name_en',
  'brands',
  'image_front_url',
  'ingredients_text',
  'ingredients_text_tr',
  'ingredients_text_en',
  'ingredients_tags',
  'allergens_tags',
  'traces_tags',
  'additives_tags',
  'nova_group',
  'nutriscore_grade',
  'labels_tags',
] as const;
