export default function NotFound() {
  return (
    <main className="portfolio-main not-found-page" id="main-content" tabIndex={-1}>
      <section className="not-found" aria-labelledby="not-found-title">
        <div className="not-found__sky" aria-hidden="true">
          <i /><i />
          <p>404</p>
          <i /><i />
        </div>
        <h1 id="not-found-title">Sorry, that page could not be found</h1>
        <p className="not-found__text">It may have moved, or the address may have a typo.</p>
        <a className="not-found__home" href="/">Go back home</a>
      </section>
    </main>
  )
}
