import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "@jest/globals";
import { EmptyState } from "../emptystate";

describe("EmptyState", () => {
  it("menampilkan judul belum ada tugas", () => {
    render(<EmptyState />);
    expect(
      screen.getByText(/belum ada tugas untuk saat ini/i),
    ).toBeInTheDocument();
  });

  it("menampilkan instruksi untuk menambah tugas", () => {
    render(<EmptyState />);
    expect(
      screen.getByText(/silakan tambahkan tugas baru/i),
    ).toBeInTheDocument();
  });

  it("merender container utama", () => {
    const { container } = render(<EmptyState />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it("snapshot: tampilan default", () => {
    const { container } = render(<EmptyState />);
    expect(container.firstChild).toMatchSnapshot();
  });
});
