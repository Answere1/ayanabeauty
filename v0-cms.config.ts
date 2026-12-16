import { defineCollection, defineConfig, fields } from 'v0-cms/config'
import { z } from 'zod'

export default defineConfig({
  collections: {
    products: defineCollection({
      label: 'Товары',
      body: false,
      schema: z.object({
        title: z.string().min(1),
        brand: z.string().min(1),
        image: fields.image(),
        price: z.number().int().positive(),
        gallery: z.array(fields.image()).default([]),
        includedProducts: z.array(z.string().trim().min(1)).default([]),
        volumes: z.array(z.object({
          label: z.string().min(1),
          price: z.number().int().positive(),
          oldPrice: z.number().int().positive().optional(),
        })).default([]),
        characteristics: fields.textarea().default(''),
        delivery: fields.textarea().default(''),
        bestseller: z.boolean().default(false),
        oldPrice: z.number().int().positive().optional(),
        stock: z.number().int().nonnegative(),
        order: z.number().int().nonnegative(),
        sections: z.array(z.string()).min(1),
        category: z.string().min(1),
        description: fields.textarea().default(''),
        shades: z.array(z.string()).default([]),
        status: z.enum(['draft', 'published']).default('published'),
      }),
    }),
  },
})
