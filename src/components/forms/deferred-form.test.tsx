import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { retryableImport } from "@/components/feedback/feedback-store";
import { DeferredForm } from "./deferred-form";

type Props = { label: string };
const Form = ({ label }: Props) => <form aria-label={label} />;

/** Sin IntersectionObserver (jsdom), el formulario se descarga de inmediato. */
describe("DeferredForm (BD-105, BD-106)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("descarga el formulario y lo muestra con sus props", async () => {
    const load = retryableImport(() => Promise.resolve(Form));
    render(
      <DeferredForm load={load} props={{ label: "Solicitud" }} whatsappUrl={null} reserve="" />,
    );
    expect(await screen.findByRole("form", { name: "Solicitud" })).toBeTruthy();
  });

  it("espera a que falte poco para verlo", async () => {
    let onIntersect: (entries: { isIntersecting: boolean }[]) => void = () => {};
    const disconnect = vi.fn();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: typeof onIntersect) {
          onIntersect = callback;
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    const factory = vi.fn(() => Promise.resolve(Form));
    render(
      <DeferredForm
        load={retryableImport(factory)}
        props={{ label: "Solicitud" }}
        whatsappUrl={null}
        reserve=""
      />,
    );
    expect(factory).not.toHaveBeenCalled();
    await act(async () => onIntersect([{ isIntersecting: true }]));
    expect(factory).toHaveBeenCalledTimes(1);
    expect(disconnect).toHaveBeenCalled();
    expect(await screen.findByRole("form", { name: "Solicitud" })).toBeTruthy();
  });

  it("si no llega: el aviso con «Intentar de nuevo» y WhatsApp, y reintenta", async () => {
    const factory = vi
      .fn<() => Promise<typeof Form>>()
      .mockRejectedValueOnce(new Error("sin red"))
      .mockResolvedValueOnce(Form);
    render(
      <DeferredForm
        load={retryableImport(factory)}
        props={{ label: "Solicitud" }}
        whatsappUrl="https://wa.me/50255551234"
        reserve=""
      />,
    );
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("link", { name: /WhatsApp/ }).getAttribute("href")).toBe(
      "https://wa.me/50255551234",
    );
    fireEvent.click(screen.getByRole("button"));
    expect(await screen.findByRole("form", { name: "Solicitud" })).toBeTruthy();
    expect(factory).toHaveBeenCalledTimes(2);
  });
});
