/**
 * El crayón que dibuja el trazo de arriba de la franja de marca (A-24, BD-049). Se ve mientras corre
 * la entrada y, con mouse, como cursor de la franja (A-27, BD-079); los dos en motion.css. Va fuera
 * de la sección, como su hermano siguiente: la máscara ondulada de .stats-band lo recortaría. En la
 * entrada, __run avanza de lado a lado y __tip sigue la onda.
 */
export function BandCrayon() {
  return (
    <span className="band-crayon" aria-hidden="true">
      <span className="band-crayon__run">
        <span className="band-crayon__tip">
          <svg viewBox="0 0 16 56" className="band-crayon__body" focusable="false">
            <path className="fill-yellow" d="M1 3a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v37H1z" />
            <path className="fill-ink" d="M1 7h14v3H1zM1 33h14v3H1z" />
            <path className="fill-yellow-600" d="M2.5 40h11L9.5 54.5a1.6 1.6 0 0 1-3 0z" />
          </svg>
        </span>
      </span>
    </span>
  );
}
