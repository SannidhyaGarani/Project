import Link from "next/link";
import { siteContent } from "@/content/site";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#faf8f2] px-4 py-16 text-center text-[#132a1e]">
      <div className="max-w-lg rounded-3xl border border-[#c5a55a]/45 bg-[#f4f0e6] p-8 shadow-xs sm:p-12">
        <p className="label-small-caps text-[#2d6a4f]">{siteContent.brand.name}</p>
        <h1 className="font-editorial mt-3 text-4xl font-medium sm:text-5xl">
          Page not found
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#3b5044] sm:text-base">
          The page you requested has moved or returned to the earth. Continue
          exploring Shrivana Eco Packaging’s compostable, plastic-free packaging range.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-full bg-[#132a1e] px-6 py-2.5 text-xs font-semibold tracking-wider text-[#faf8f2] uppercase transition hover:bg-[#2d6a4f]"
          >
            Return to Homepage
          </Link>
          <Link
            href="/#enquiry"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[#c5a55a]/60 bg-[#faf8f2] px-5 py-2.5 text-xs font-semibold text-[#132a1e] transition hover:border-[#2d6a4f]"
          >
            Start a Conversation
          </Link>
        </div>
      </div>
    </main>
  );
}
