// Title + optional author, shared by the Notes Archive and the homepage.
// The inner block is centred on the page, and its text is left-aligned,
// so the author name lines up under the start of the title.
export default function NoteTitle({ title, author }: { title: string; author?: string }) {
  return (
    <div className="w-full flex justify-center">
      <div className="w-full max-w-screen-xl px-5 text-center">
        <div className="inline-block text-left py-7">
          <h2 className="text-[clamp(1.5em,4vw,3em)]">{title}</h2>
          {author && (
            <p className="mt-2 text-[clamp(1em,2vw,1.5em)] italic font-semibold">{author}</p>
          )}
        </div>
      </div>
    </div>
  );
}