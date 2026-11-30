import { describe, expect, it } from "vitest";
import { plantDirectionsUrl } from "./directions";

describe("plantDirectionsUrl (BD-111)", () => {
  it("Google Maps hacia la razón social y la dirección de los ajustes", () => {
    const url = new URL(
      plantDirectionsUrl(
        "Industrias Bolik, S.A.",
        "6a. Avenida 6-31, zona 2, San José Villa Nueva, Guatemala",
      ),
    );
    expect(url.origin + url.pathname).toBe("https://www.google.com/maps/dir/");
    expect(url.searchParams.get("api")).toBe("1");
    expect(url.searchParams.get("destination")).toBe(
      "Industrias Bolik, S.A., 6a. Avenida 6-31, zona 2, San José Villa Nueva, Guatemala",
    );
  });

  it("sin espacios de más ni partes vacías", () => {
    const destination = new URL(plantDirectionsUrl("  ", " Villa Nueva ")).searchParams.get(
      "destination",
    );
    expect(destination).toBe("Villa Nueva");
  });
});
