import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, jest } from "@jest/globals";
import { Input } from "../input";

describe("Input", () => {
  it('merender input dengan type="text" secara default', () => {
    render(<Input />);
    expect(screen.getByRole("textbox")).toHaveAttribute("type", "text");
  });

  it("merender dengan type yang diberikan", () => {
    render(<Input type="email" />);
    expect(screen.getByRole("textbox")).toHaveAttribute("type", "email");
  });

  it("merender placeholder dengan benar", () => {
    render(<Input placeholder="Masukkan nama" />);
    expect(screen.getByPlaceholderText("Masukkan nama")).toBeInTheDocument();
  });

  it("menerima input dari pengguna (controlled via onChange)", () => {
    const handleChange = jest.fn();
    render(<Input onChange={handleChange} />);
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "hello" },
    });
    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  it("menampilkan value yang diberikan", () => {
    render(<Input value="test value" onChange={() => {}} />);
    expect(screen.getByRole("textbox")).toHaveValue("test value");
  });

  it("meneruskan props tambahan ke elemen input", () => {
    render(<Input data-testid="my-input" maxLength={50} />);
    const input = screen.getByTestId("my-input");
    expect(input).toHaveAttribute("maxLength", "50");
  });

  it("snapshot: tampilan default (tanpa props)", () => {
    const { container } = render(<Input />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it("snapshot: dengan semua props diisi", () => {
    const { container } = render(
      <Input
        type="text"
        placeholder="Tambah Tugas Baru"
        data-testid="title-input"
        value="Belajar Testing"
        onChange={() => {}}
      />,
    );
    expect(container.firstChild).toMatchSnapshot();
  });
});
