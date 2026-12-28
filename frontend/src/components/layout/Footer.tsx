import Link from 'next/link';
import { GraduationCap } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1E3A5F] text-white">
                <GraduationCap className="h-4 w-4" />
              </div>
              <span className="text-base font-bold text-[#1E3A5F]">EduAbroad BD</span>
            </div>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
              Helping Bangladeshi students make transparent, data-backed study abroad
              decisions with AI eligibility checks, official country visa rates, and
              admin-verified consultancy agencies.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Explore
            </h4>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
              <li>
                <Link href="/destinations" className="hover:text-[#2E75B6]">
                  Study Destinations
                </Link>
              </li>
              <li>
                <Link href="/universities" className="hover:text-[#2E75B6]">
                  Universities & Programs
                </Link>
              </li>
              <li>
                <Link href="/agencies" className="hover:text-[#2E75B6]">
                  Verified Agencies
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Platform
            </h4>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
              <li>
                <Link href="/about" className="hover:text-[#2E75B6]">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#2E75B6]">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-[#2E75B6]">
                  Agency Onboarding
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-4 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} EduAbroad BD. Built for Bangladeshi students.</p>
          <p className="mt-2 sm:mt-0">
            Developer by - Rakibul Hasan Contact:{' '}
            <a
              href="mailto:rakib932676@gmail.com"
              className="text-slate-600 hover:text-[#2E75B6] hover:underline"
            >
              rakib932676@gmail.com
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
