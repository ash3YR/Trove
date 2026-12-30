import UploadPanel from "@/components/upload-panel";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-6 py-12 sm:py-16">
      <header className="mb-10">
        <p className="text-sm font-semibold tracking-widest text-emerald-700 uppercase">Trove</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
          Your study second brain
        </h1>
        <p className="mt-3 max-w-xl text-stone-600">
          Upload PDFs, slides, and notes. They stay on your machine, ready to search, ask, and
          organize.
        </p>
      </header>

      <UploadPanel />
    </main>
  );
}
