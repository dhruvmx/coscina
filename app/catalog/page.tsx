import { Brand } from "@/components/brand";
import Link from "next/link";
export const metadata = { title: "Sample catalog", robots: { index: false } };
export default function Catalog() {
  return (
    <>
      <header className="bar">
        <Brand />
        <Link href="/dashboard">Workspace</Link>
      </header>
      <main id="main" className="catalog">
        <h1>Sample catalog</h1>
        <p>A public page for trying Coscina. These products are examples.</p>
        {[
          ["Arc desk light", "Adjustable aluminium task light", 89],
          ["Ridge notebook", "Lay-flat notebook, recycled paper", 24],
          ["Field tray", "Solid ash desktop organiser", 38],
        ].map(([name, description, price], i) => (
          <article key={name} id={"item" + i}>
            <h2>
              <a href={"#item" + i}>{name}</a>
            </h2>
            <p>{description}</p>
            <strong className="price">${price}</strong>
          </article>
        ))}
      </main>
    </>
  );
}
