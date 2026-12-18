import { Skeleton } from "@/components/ui/skeleton";

/**
 * Lugar de una ProductCard mientras carga en el cliente (buscador, filtros): mismo marco, mismo
 * cuadro 1:1 y mismas alturas de línea que una tarjeta con el nombre en una línea: línea text-xs
 * (16 px), título leading-tight (20 px; 22.5 px desde sm), colores (20 px) y el pie con la flecha.
 */
export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col rounded-lg border-2 border-line bg-paper"
    >
      <Skeleton className="aspect-square rounded-t-[calc(var(--radius-lg)-2px)] rounded-b-none border-b-2 border-line" />
      <div className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-5 w-3/4 sm:h-[1.40625rem]" />
        <Skeleton className="mt-1 h-5 w-1/2" />
        <div className="mt-auto flex items-center justify-between pt-2">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="size-7 rounded-full sm:size-10" />
        </div>
      </div>
    </div>
  );
}
