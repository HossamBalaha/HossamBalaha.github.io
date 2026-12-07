// The Books page: authored books with publisher links.
import { EntryCard, PageHeader } from "@/Components/Ui";
import Reveal from "@/Components/Reveal";
import Seo from "@/Components/Seo";
import { Books } from "@/Data/DataIndex";

// Export the Books page component.
export default function BooksPage() {
  // Render one card per authored book.
  return (
    <div>
      <Seo
          Description="Books authored by Hossam Magdy Balaha, including Statistical Inference for Artificial Intelligence Experiments — Foundations of Data and Assumption Checking (Amazon KDP, 2026)."
          Title="Authored Books"
      />
      <PageHeader
          Subtitle="Authored books with purchase, companion-site, and repository links."
          Title="Authored Books"
      />
      {Books.map((book, index) => (
        <section key={book.Title}>
          <h2 className="result-group-label" id={"book-" + (index + 1)}>{book.Title}</h2>
          <Reveal delay={index * 60}>
          <EntryCard Links={book.Links} Time={book.Time} Title={book.Title} Venue={book.Venue}/>
        </Reveal>
        </section>
      ))}
    </div>
  );
}
