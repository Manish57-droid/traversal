import Link from "next/link";
import StudyIllustration from "./StudyIllustration";

export default function Hero({ userId }: { userId?: string }) {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-fade" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-8 lg:py-28">
        <div>
          <h1 className="font-display text-4xl leading-[1.1] text-fg sm:text-5xl lg:text-6xl">
            Placement prep that <span className="italic text-accent">actually feels real.</span>
          </h1>
          <p className="mt-6 max-w-md text-base text-fg-muted sm:text-lg">
            Aptitude preparation, technical assessments, and DSA practice designed to help 
            students build confidence and prepare for placement opportunities. Built for individual learners 
            and colleges looking to strengthen their students' placement readiness.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            {userId ? (
              <Link href="/dashboard" className="btn-primary">Continue where you left off</Link>
            ) : (
              <>
                <Link href="/sign-up" className="btn-primary">Join as Student</Link>
                <Link href="/sign-up" className="btn-secondary">Start Teaching</Link>
              </>
            )}
          </div>
        </div>

        <StudyIllustration />
      </div>
    </section>
  );
}
