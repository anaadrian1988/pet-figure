/** Stars and paper bits on both sides of a finished figure. Decoration only: styles in FigureExperience.css. */
export default function Confetti() {
  const star = "M12 1.5l3 6.9 7.5.7-5.7 4.9 1.7 7.3L12 17.4l-6.5 3.9 1.7-7.3L1.5 9.1 9 8.4z";
  const side = (
    <>
      <path className="fill-create-yellow" d={star} transform="translate(12 6) rotate(-14 12 12) scale(1.35)" />
      <circle className="fill-toy-red" cx="9" cy="62" r="4.5" />
      <path className="fill-(--back)" d="M0 0h13v7H0z" transform="translate(36 58) rotate(32)" />
      <path className="stroke-toy-red" d="M10 96c6-7 9 6 15-1s9 6 15-1" fill="none" strokeWidth="3.6" strokeLinecap="round" />
      <path className="fill-white" d={star} transform="translate(26 114) rotate(12 12 12) scale(1.05)" />
      <path className="fill-create-yellow" d="M0 0h12v6.5H0z" transform="translate(7 142) rotate(-28)" />
      <circle className="fill-(--back)" cx="44" cy="164" r="4" />
      <path className="fill-create-yellow" d={star} transform="translate(8 168) rotate(18 12 12) scale(.85)" />
    </>
  );
  return (
    <>
      <svg className="figure-confetti left-[3.5%]" viewBox="0 0 54 196" aria-hidden>{side}</svg>
      <svg className="figure-confetti right-[3.5%] rotate-180" viewBox="0 0 54 196" aria-hidden>{side}</svg>
    </>
  );
}
