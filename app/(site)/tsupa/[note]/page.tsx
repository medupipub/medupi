// app/(site)/tsupa/[note]/page.tsx
// A note's own address (/tsupa/some-note) sends readers to that note
// inside the full archive, rather than showing it on its own.
import { redirect } from 'next/navigation';

type Props = {
  params: Promise<{ note: string }>;
};

export default async function SingleNotePage({ params }: Props) {
  const { note } = await params;
  redirect(`/tsupa#${encodeURIComponent(note)}`);
}