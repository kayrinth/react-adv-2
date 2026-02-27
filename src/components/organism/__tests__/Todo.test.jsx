import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, jest, beforeEach } from "@jest/globals";
import { Todo } from "../todo";
import { useTodo } from "../../../hooks/useTodo";

jest.mock("../../../hooks/useTodo", () => ({
  useTodo: jest.fn(),
}));

const makeTodo = (id, title, completed = false) => ({ id, title, completed });

describe("Todo", () => {
  const mockRemove = jest.fn();
  const mockToggle = jest.fn();

  beforeEach(() => {
    mockRemove.mockClear();
    mockToggle.mockClear();
  });

  it("menampilkan EmptyState jika todos kosong", () => {
    useTodo.mockReturnValue({
      todos: [],
      remove: mockRemove,
      toggle: mockToggle,
    });
    render(<Todo />);
    expect(
      screen.getByText(/belum ada tugas untuk saat ini/i),
    ).toBeInTheDocument();
  });

  it("tidak menampilkan EmptyState jika ada todos", () => {
    useTodo.mockReturnValue({
      todos: [makeTodo(1, "Belajar React")],
      remove: mockRemove,
      toggle: mockToggle,
    });
    render(<Todo />);
    expect(
      screen.queryByText(/belum ada tugas untuk saat ini/i),
    ).not.toBeInTheDocument();
  });

  it("merender semua todo yang ada", () => {
    useTodo.mockReturnValue({
      todos: [
        makeTodo(1, "Belajar React"),
        makeTodo(2, "Belajar Jest"),
        makeTodo(3, "Belajar Redux"),
      ],
      remove: mockRemove,
      toggle: mockToggle,
    });
    render(<Todo />);
    expect(screen.getByText("Belajar React")).toBeInTheDocument();
    expect(screen.getByText("Belajar Jest")).toBeInTheDocument();
    expect(screen.getByText("Belajar Redux")).toBeInTheDocument();
  });

  it("todo yang completed memiliki class line-through", () => {
    useTodo.mockReturnValue({
      todos: [makeTodo(1, "Selesai", true)],
      remove: mockRemove,
      toggle: mockToggle,
    });
    render(<Todo />);
    expect(screen.getByText("Selesai")).toHaveClass("line-through");
  });

  it("todo yang belum selesai tidak memiliki class line-through", () => {
    useTodo.mockReturnValue({
      todos: [makeTodo(1, "Belum Selesai", false)],
      remove: mockRemove,
      toggle: mockToggle,
    });
    render(<Todo />);
    expect(screen.getByText("Belum Selesai")).not.toHaveClass("line-through");
  });

  it("memanggil remove dengan id yang benar saat tombol hapus diklik", () => {
    useTodo.mockReturnValue({
      todos: [makeTodo(42, "Hapus Saya")],
      remove: mockRemove,
      toggle: mockToggle,
    });
    render(<Todo />);
    fireEvent.click(screen.getByRole("button"));
    expect(mockRemove).toHaveBeenCalledWith(42);
  });

  it("memanggil remove untuk todo yang tepat jika ada banyak todo", () => {
    useTodo.mockReturnValue({
      todos: [makeTodo(1, "Pertama"), makeTodo(2, "Kedua")],
      remove: mockRemove,
      toggle: mockToggle,
    });
    render(<Todo />);
    const buttons = screen.getAllByRole("button");
    fireEvent.click(buttons[1]); // tombol hapus todo kedua
    expect(mockRemove).toHaveBeenCalledWith(2);
  });

  it("memanggil toggle dengan id dan status berlawanan saat checkbox diklik", () => {
    useTodo.mockReturnValue({
      todos: [makeTodo(5, "Toggle Saya", false)],
      remove: mockRemove,
      toggle: mockToggle,
    });
    render(<Todo />);
    fireEvent.click(screen.getByRole("checkbox"));
    expect(mockToggle).toHaveBeenCalledWith(5, true);
  });

  it("memanggil toggle dengan completed=false jika todo sudah completed", () => {
    useTodo.mockReturnValue({
      todos: [makeTodo(5, "Sudah Selesai", true)],
      remove: mockRemove,
      toggle: mockToggle,
    });
    render(<Todo />);
    fireEvent.click(screen.getByRole("checkbox"));
    expect(mockToggle).toHaveBeenCalledWith(5, false);
  });

  // --- Snapshot ---
  it("snapshot: daftar dengan beberapa todo", () => {
    useTodo.mockReturnValue({
      todos: [
        makeTodo(1, "Belajar React", false),
        makeTodo(2, "Belajar Jest", true),
      ],
      remove: mockRemove,
      toggle: mockToggle,
    });
    const { container } = render(<Todo />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it("snapshot: EmptyState", () => {
    useTodo.mockReturnValue({
      todos: [],
      remove: mockRemove,
      toggle: mockToggle,
    });
    const { container } = render(<Todo />);
    expect(container.firstChild).toMatchSnapshot();
  });
});
