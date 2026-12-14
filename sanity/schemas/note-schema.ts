import type { Rule } from 'sanity';

const announcement = {
  name: 'note',
  title: 'Note',
  type: 'document',
  fields: [

    {
      name: 'title',
      title: 'Title',
      type: 'string',

    },
    {
      name: 'author',
      title: 'Author (optional)',
      type: 'string',
      description: 'Shown under the title. Leave empty if there is no author to credit.',
    },
    {
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "title",
        maxLength: 96,
      },
      description: 'Used for direct links: medupipub.com/tsupa/<slug>. Click "Generate" after writing the title.',
      validation: (rule: Rule) => rule.required(),
    },
    {
      name: 'images',
      title: 'Images',
      type: 'array',
      of: [{ type: 'image' }],
    },
    {
      name: 'captions',
      title: 'Captions for Images',
      type: 'array',
      of: [{ type: 'string' }],
      description: 'Captions should be in the same order as the images above.',
    },
    {
      name: 'pdf',
      title: 'PDF (optional)',
      type: 'file',
      options: {
        accept: 'application/pdf',
      }
    },
    {
      name: 'pdfLayout',
      title: 'PDF Layout',
      type: 'string',
      description: 'How the PDF pages are shown. Spreads only appear on desktop; phones always show single pages.',
      options: {
        list: [
          { title: 'Single pages', value: 'single' },
          { title: 'Two-page spreads', value: 'spreads' },
          { title: 'Cover on its own, then spreads', value: 'coverSpreads' },
        ],
        layout: 'radio',
      },
      initialValue: 'single',
      hidden: ({ parent }: { parent?: { pdf?: unknown } }) => !parent?.pdf,
    },
    {
      name: 'eventDescription',
      title: 'Event Description',
      type: "array",
      of: [{ type: "block" }],
    },
    {
      name: 'validUntil',
      title: 'Valid Until',
      type: 'datetime',
      description: 'Use this to determine if the announcement should be archived after this date.',
    },
    {
      name: 'eventDates',
      title: 'Event Dates',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'date',
              title: 'Date',
              type: 'datetime',

            },
            {
              name: 'venue',
              title: 'Venue Name',
              type: 'string',
            },
            {
              name: 'address',
              title: 'Address',
              type: 'string',
            },
            {
              name: 'time',
              title: 'Time',
              type: 'string',
            },
            {
              name: 'description',
              title: 'Description',
              type: 'string',
            },

          ]
        },
      ],
    },
  ],
};


export default announcement;