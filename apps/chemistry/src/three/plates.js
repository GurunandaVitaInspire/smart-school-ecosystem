// Plate pictures for the conveyor belt on the home page: a ceramic dish with each game's 3D model.
// Pre-drawn (public/plates/*.webp) so the belt looks right even where the browser has no WebGL,
// and the home page no longer renders six 3D scenes at startup.
const IDS = ['elements', 'latin', 'ions', 'cross', 'laws', 'lab'];
const images = Object.fromEntries(IDS.map(id => [id, `${import.meta.env.BASE_URL}plates/${id}.webp`]));

/** URLs of the plate images, keyed by game id. */
export const plateImages = () => Promise.resolve(images);
