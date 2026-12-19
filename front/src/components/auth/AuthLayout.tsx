import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  slogan: string;
  children: ReactNode;
};

export function AuthLayout({ title, subtitle, slogan, children }: AuthLayoutProps) {
  return (
    <main className="grid min-h-screen md:grid-cols-[1.1fr_1fr]">
      <section className="flex flex-col justify-between bg-primary p-8 text-white md:p-12">
        <Logo
          size={40}
          className="text-white [&_.text-primary]:text-primary-soft [&_svg_rect]:fill-white [&_svg_path]:fill-primary [&_svg_circle]:fill-white"
        />

        <div className="hidden md:block">
          <p className="whitespace-pre-line text-4xl font-extrabold leading-relaxed">{slogan}</p>
          <p className="mt-8 font-mono text-primary-soft">WHERE SHOULD WE GO?</p>
        </div>
      </section>

      <section className="px-8 py-12 md:px-16 md:py-16">
        <div className="mx-auto max-w-sm">
          <p className="font-mono text-muted">{subtitle}</p>
          <h1 className="mb-8 mt-3 text-3xl font-bold">{title}</h1>
          {children}
        </div>
      </section>
    </main>
  );
}
