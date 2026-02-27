import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, jest, beforeEach } from "@jest/globals";
import { Navbar } from "../navbar";
import { useTheme } from "../../../lib/theme/useTheme";
jest.mock("../../../lib/theme/useTheme");

describe("Navbar", () => {
  const mockSetTheme = jest.fn();

  beforeEach(() => {
    mockSetTheme.mockClear();
  });

  it("merender tombol toggle tema", () => {
    useTheme.mockReturnValue({ theme: "light", setTheme: mockSetTheme });
    render(<Navbar />);
    expect(screen.getByRole("button")).toBeInTheDocument();
  });

  it("merender elemen header", () => {
    useTheme.mockReturnValue({ theme: "light", setTheme: mockSetTheme });
    render(<Navbar />);
    expect(screen.getByRole("banner")).toBeInTheDocument();
  });

  it("memanggil setTheme saat tombol diklik (dari light ke dark)", () => {
    useTheme.mockReturnValue({ theme: "light", setTheme: mockSetTheme });
    render(<Navbar />);
    fireEvent.click(screen.getByRole("button"));
    expect(mockSetTheme).toHaveBeenCalledTimes(1);
    const updater = mockSetTheme.mock.calls[0][0];
    expect(updater("light")).toBe("dark");
  });

  it("memanggil setTheme saat tombol diklik (dari dark ke light)", () => {
    useTheme.mockReturnValue({ theme: "dark", setTheme: mockSetTheme });
    render(<Navbar />);
    fireEvent.click(screen.getByRole("button"));
    const updater = mockSetTheme.mock.calls[0][0];
    expect(updater("dark")).toBe("light");
  });

  // --- Snapshot ---
  it("snapshot: tema light", () => {
    useTheme.mockReturnValue({ theme: "light", setTheme: mockSetTheme });
    const { container } = render(<Navbar />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it("snapshot: tema dark", () => {
    useTheme.mockReturnValue({ theme: "dark", setTheme: mockSetTheme });
    const { container } = render(<Navbar />);
    expect(container.firstChild).toMatchSnapshot();
  });
});
