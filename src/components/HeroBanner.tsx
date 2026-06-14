export function HeroBanner({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <section className="hero-banner">
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </section>
  );
}
