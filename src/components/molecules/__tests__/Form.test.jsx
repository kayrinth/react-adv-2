import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, jest, beforeEach } from "@jest/globals";
import { Form } from "../form";
import { useTodo } from "../../../hooks/useTodo";

jest.mock("../../../hooks/useTodo", () => ({
  useTodo: jest.fn(),
}));

describe("Form", () => {
  const mockAdd = jest.fn();

  beforeEach(() => {
    useTodo.mockReturnValue({ add: mockAdd });
    mockAdd.mockClear();
  });

  it("merender input dengan placeholder yang benar", () => {
    render(<Form />);
    expect(
      screen.getByPlaceholderText(/tambah tugas baru/i),
    ).toBeInTheDocument();
  });

  it("merender tombol tambah", () => {
    render(<Form />);
    expect(screen.getByRole("button", { name: /tambah/i })).toBeInTheDocument();
  });

  it("memanggil add dengan data yang benar saat form disubmit", async () => {
    const user = userEvent.setup();
    render(<Form />);

    await user.type(
      screen.getByPlaceholderText(/tambah tugas baru/i),
      "Belajar Jest",
    );
    await user.click(screen.getByRole("button", { name: /tambah/i }));

    expect(mockAdd).toHaveBeenCalledTimes(1);
    expect(mockAdd).toHaveBeenCalledWith({
      title: "Belajar Jest",
      completed: false,
      userId: 1,
    });
  });

  it("tidak memanggil add jika input kosong", () => {
    render(<Form />);
    fireEvent.submit(
      screen.getByPlaceholderText(/tambah tugas baru/i).closest("form"),
    );
    expect(mockAdd).not.toHaveBeenCalled();
  });

  it("tidak memanggil add jika input hanya berisi spasi", async () => {
    const user = userEvent.setup();
    render(<Form />);

    await user.type(screen.getByPlaceholderText(/tambah tugas baru/i), "   ");
    await user.click(screen.getByRole("button", { name: /tambah/i }));

    expect(mockAdd).not.toHaveBeenCalled();
  });

  it("menerima className custom dari luar", () => {
    const { container } = render(<Form className="custom-form" />);
    expect(container.querySelector("form")).toHaveClass("custom-form");
  });
});
