/**
 * «60» dibujado a mano (BD-059): el ícono del aniversario en la franja de marca. Trazo grueso del
 * color del texto; cada número se dibuja solo (pathLength, A-24). Decorativo: siempre va junto a
 * «60 años escribiendo con Guatemala».
 */
export function SixtyMark({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 36 24"
      width="36"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        pathLength={1}
        d="M13 2.5C7.5 4.5 3 9.5 3 15.2c0 3.8 2.3 6.3 5.5 6.3s5.7-2.3 5.7-5.3-2.2-4.9-5-4.9c-2.6 0-4.8 1.5-5.9 3.9"
      />
      <path
        pathLength={1}
        d="M27.3 2.5c-4 .2-6.8 4.7-6.8 10.2 0 5.2 2.3 8.8 5.7 8.8 4 0 6.9-4.6 6.9-10.2 0-5.2-2.3-9-5.8-8.8Z"
      />
    </svg>
  );
}
