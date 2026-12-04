import Link from "next/link";

/** Shown with every set of results: how they are ordered and what we are not. */
export default function ResultsNote({ className = "" }: { className?: string }) {
  return (
    <p className={"text-[11.5px] leading-relaxed text-paper-600 " + className}>
      Featured and Suburb leader listings are paid placements and appear first.{" "}
      <Link href="/methodology" className="underline hover:text-paper-400">How listings are ordered</Link>.
      We are an independent directory, not a law firm, and we do not recommend any lawyer. Check a
      lawyer&apos;s practising certificate with your state regulator before engaging them.
    </p>
  );
}
