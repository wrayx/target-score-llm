import Link from "next/link";

export default function Footer() {
  return (
    <footer className="shell">
      <div className="family">
        <Link className="brand" href="/"> <span>target<em>/score</em></span></Link>
        <nav aria-label="More">
          <a href="https://wrayx.uk/">Wray</a>
          <a href="https://wrayx.uk/open-bookshelf/">Open Bookshelf</a>
          <a href="https://github.com/wrayx">GitHub</a>
          <a href="mailto:wrayqwq@gmail.com">Email</a>
        </nav>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
