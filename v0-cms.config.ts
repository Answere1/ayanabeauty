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
