import Header from "@/components/Header";
import { Button } from "@/components/ui";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="grid min-h-[100svh] place-items-center px-5 pt-[72px] text-center">
        <div>
          <p className="overline text-ink-3">Gabim 404</p>
          {/* an eye chart that gets blurrier line by line */}
          <div className="mt-6 font-display font-semibold leading-[1.05] tracking-[0.04em]">
            <p className="text-[72px] sm:text-[110px]">404</p>
            <p className="text-[34px] sm:text-[48px]" style={{ filter: "blur(1px)" }}>
              FAQJA
            </p>
            <p className="text-[22px] sm:text-[30px]" style={{ filter: "blur(2px)" }}>
              NUK U GJET
            </p>
            <p className="text-[14px] sm:text-[18px]" style={{ filter: "blur(3px)" }}>
              ndoshta duhet një kontroll
            </p>
          </div>
          <p className="mx-auto mt-8 max-w-[360px] text-[16px] leading-[1.5] text-ink-2">Kjo faqe s&apos;po duket qartë. Kthehu te kreu ose shiko koleksionin.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="/">Kreu</Button>
            <Button href="/koleksioni" variant="secondary">
              Koleksioni
            </Button>
          </div>
        </div>
      </main>
    </>
  );
}
