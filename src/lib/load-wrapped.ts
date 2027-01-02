let photo: HTMLImageElement | undefined // held on to, so the browser keeps it ready

/** Fetches Wrapped and the photo on its cover. Called ahead of the click, so the story is there at once. */
export function loadWrapped() {
  if (typeof Image !== 'undefined' && !photo) {
    photo = new Image() // not during the build, which has no browser
    photo.src = '/wrapped-portrait.webp'
    photo.decode().catch(() => { photo = undefined })
  }
  return import('@/components/Wrapped')
}
