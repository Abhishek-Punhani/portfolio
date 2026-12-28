import Link from "next/link";
import { LanyardStage } from "@/components/lanyard-stage";

export default function NotFound() {
  return (
    <main className="relative h-dvh overflow-hidden">
      <h1 className="sr-only">Page not found</h1>
      <div className="absolute inset-0"><LanyardStage variant="lost" /></div>
      <div className="pointer-events-none absolute inset-x-0 bottom-[8vh] flex justify-center">
        <Link href="/" className="btn btn-solid pointer-events-auto">Back to home</Link>
      </div>
    </main>
  );
}
