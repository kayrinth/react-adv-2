import { render, screen } from "@testing-library/react";
import { Info } from "../info";
import { describe, it, expect, jest } from "@jest/globals";
import { useTodo } from "../../../hooks/useTodo";

jest.mock("../../../hooks/useTodo", () => ({
  useTodo: jest.fn(),
}));

const makeTodos = (items) =>
  items.map(([id, completed]) => ({ id, title: `Task ${id}`, completed }));

describe("Info", () => {
  it("menampilkan label Belum Selesai dan Selesai", () => {
    useTodo.mockReturnValue({ todos: [] });
    render(<Info />);
    expect(screen.getByText("Belum Selesai")).toBeInTheDocument();
    expect(screen.getByText("Selesai")).toBeInTheDocument();
  });

  it('menampilkan 0 belum selesai dan "0 de 0" saat todos kosong', () => {
    useTodo.mockReturnValue({ todos: [] });
    render(<Info />);
    expect(screen.getByText("0")).toBeInTheDocument(); 
    expect(screen.getByText("0 de 0")).toBeInTheDocument();
  });

  it("menghitung jumlah belum selesai dengan benar", () => {
    useTodo.mockReturnValue({
      todos: makeTodos([
        [1, false],
        [2, false],
        [3, true],
      ]),
    });
    render(<Info />);
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it('menghitung jumlah selesai dengan format "completed de total"', () => {
    useTodo.mockReturnValue({
      todos: makeTodos([
        [1, true],
        [2, true],
        [3, false],
      ]),
    });
    render(<Info />);
    expect(screen.getByText("2 de 3")).toBeInTheDocument();
  });

  it("jika semua selesai: belum selesai = 0, selesai = total de total", () => {
    useTodo.mockReturnValue({
      todos: makeTodos([
        [1, true],
        [2, true],
      ]),
    });
    render(<Info />);
    expect(screen.getByText("0")).toBeInTheDocument();
    expect(screen.getByText("2 de 2")).toBeInTheDocument();
  });

  it("snapshot: dengan daftar todo campuran", () => {
    useTodo.mockReturnValue({
      todos: makeTodos([
        [1, false],
        [2, true],
        [3, false],
      ]),
    });
    const { container } = render(<Info />);
    expect(container.firstChild).toMatchSnapshot();
  });
});
