import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, jest } from "@jest/globals";
import { Button } from "../button";

describe("Button", () => {
  it("merender children dengan benar", () => {
    render(<Button>Klik Saya</Button>);
    expect(
      screen.getByRole("button", { name: /klik saya/i }),
    ).toBeInTheDocument();
  });

  it('menggunakan class ghost jika variant="ghost"', () => {
    render(<Button variant="ghost">Ghost</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-transparent");
  });

  it("menggunakan ukuran default (px-4 py-2) jika size tidak diberikan", () => {
    render(<Button>Default Size</Button>);
    expect(screen.getByRole("button")).toHaveClass("px-4", "py-2");
  });

  it('menggunakan ukuran icon (p-2) jika size="icon"', () => {
    render(<Button size="icon">+</Button>);
    expect(screen.getByRole("button")).toHaveClass("p-2");
  });

  it("menggabungkan className custom dengan class bawaan", () => {
    render(<Button className="custom-class">Custom</Button>);
    const button = screen.getByRole("button");
    expect(button).toHaveClass("custom-class");
    expect(button).toHaveClass("bg-primary"); // class bawaan tetap ada
  });

  it("memanggil onClick saat diklik", () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Klik</Button>);
    fireEvent.click(screen.getByRole("button"));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("tidak memanggil onClick saat button disabled", () => {
    const handleClick = jest.fn();
    render(
      <Button onClick={handleClick} disabled>
        Disabled
      </Button>,
    );
    fireEvent.click(screen.getByRole("button"));
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("meneruskan props tambahan ke elemen button", () => {
    render(
      <Button data-testid="my-btn" aria-label="aksi">
        Submit
      </Button>,
    );
    const button = screen.getByTestId("my-btn");
    expect(button).toHaveAttribute("aria-label", "aksi");
  });
});
