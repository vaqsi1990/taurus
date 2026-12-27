import Link from "next/link";
import { TaurusLogo } from "@/components/TaurusLogo";
import "./globals.css";

export default function NotFound() {
  return (
    <html lang="ka">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#0E1116] px-6 text-center text-[#FCFEFB] antialiased">
        <div className="mb-8">
          <TaurusLogo size="md" theme="dark" />
        </div>
        <p className="font-mono text-xs font-semibold tracking-[0.22em] text-[#DE000F] uppercase">
          Error 404
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#FCFEFB] sm:text-5xl">
          გვერდი ვერ მოიძებნა
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-[#B5B5BF]">
          მოთხოვნილი გვერდი არ არსებობს ან გადატანილია. დაბრუნდით მთავარ გვერდზე.
        </p>
        <Link
          href="/ka"
          className="mt-8 inline-flex items-center justify-center rounded-xl bg-[#DE000F] px-6 py-3 text-sm font-semibold text-[#FCFEFB] shadow-lg shadow-[#310003]/50 transition hover:bg-[#CC040F]"
        >
          მთავარ გვერდზე დაბრუნება
        </Link>
      </body>
    </html>
  );
}
