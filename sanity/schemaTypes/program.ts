import {defineArrayMember, defineField, defineType} from "sanity";

export const programType = defineType({
  name: "program",
  title: "Program",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Program name",
      type: "string",
      validation: (Rule) => Rule.required().min(2).max(120).custom(
        (value) => !value || value.trim().length >= 2 || "Enter a program name.",
      ),
    }),
    defineField({
      name: "description",
      title: "Description",
      description: "Leave a blank line between paragraphs.",
      type: "text",
      rows: 5,
      validation: (Rule) => Rule.required().min(10).max(1000).custom(
        (value) => !value || value.trim().length >= 10 || "Enter a description of at least 10 characters.",
      ),
    }),
    defineField({
      name: "placement",
      title: "Display as",
      type: "string",
      description: "Partnerships appear below the numbered program cards on Our services.",
      initialValue: "card",
      options: {
        layout: "radio",
        list: [
          {title: "Program card", value: "card"},
          {title: "Community partnership", value: "partnership"},
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "images",
      title: "Images",
      description: "Optional. Add alternative text to each image and drag to change the order.",
      type: "array",
      of: [
        defineArrayMember({
          type: "image",
          fields: [
            defineField({
              name: "alt",
              title: "Alternative text",
              description: "Describe the image for people using screen readers.",
              type: "string",
              validation: (Rule) => Rule.required().max(200).custom(
                (value) => !value || !!value.trim() || "Describe the image.",
              ),
            }),
          ],
          validation: (Rule) => Rule.custom((image) => !!image?.asset || "Choose an image."),
          preview: {select: {title: "alt", media: "asset"}},
        }),
      ],
    }),
    defineField({
      name: "links",
      title: "Links",
      description: "Optional. Give each link a descriptive label and drag to change the order.",
      type: "array",
      of: [
        defineArrayMember({
          name: "programLink",
          title: "Link",
          type: "object",
          fields: [
            defineField({
              name: "label",
              title: "Link text",
              type: "string",
              validation: (Rule) => Rule.required().max(120).custom(
                (value) => !value || !!value.trim() || "Enter link text.",
              ),
            }),
            defineField({
              name: "url",
              title: "Website address",
              type: "url",
              description: "Include https:// or http:// at the start of the address.",
              validation: (Rule) => Rule.required().uri({scheme: ["https", "http"]}),
            }),
          ],
          preview: {select: {title: "label", subtitle: "url"}},
        }),
      ],
    }),
    defineField({
      name: "sortOrder",
      title: "Display order",
      description: "Lower numbers appear first within each section. Use 10, 20, 30 and so on to leave room between entries.",
      type: "number",
      initialValue: 100,
      validation: (Rule) => Rule.required().integer().min(0),
    }),
    defineField({
      name: "showOnWebsite",
      title: "Show on website",
      description: "Turn off and publish to hide this program. Turn on and publish to restore it. Keep the record for later use.",
      type: "boolean",
      initialValue: true,
      validation: (Rule) => Rule.required(),
    }),
  ],
  orderings: [{
    title: "Website order",
    name: "websiteOrder",
    by: [{field: "sortOrder", direction: "asc"}, {field: "name", direction: "asc"}],
  }],
  preview: {
    select: {title: "name", order: "sortOrder", visible: "showOnWebsite", placement: "placement", media: "images.0"},
    prepare({title, order, visible, placement, media}) {
      return {
        title,
        media,
        subtitle: `${placement === "partnership" ? "Partnership" : "Card"} · Order ${order ?? 100} · ${visible === true ? "Shown when published" : "Hidden from website"}`,
      };
    },
  },
});
