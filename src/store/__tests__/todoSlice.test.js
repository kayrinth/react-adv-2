import { configureStore } from "@reduxjs/toolkit";
import reducer, {
  fetchTodos,
  addTodo,
  deleteTodo,
  toggleTodo,
} from "../todoSlice";
import { describe, it, expect, jest } from "@jest/globals";
import * as todoApi from "../../api/todo.api";

jest.mock("../../api/todo.api", () => ({
  getTodos: jest.fn(),
  createTodo: jest.fn(),
  removeTodo: jest.fn(),
  updateTodo: jest.fn(),
}));

const makeStore = () => configureStore({ reducer: { todos: reducer } });

const initialState = { todos: [], loading: false, error: null };

describe("todoSlice reducer", () => {
  // --- fetchTodos ---
  describe("fetchTodos", () => {
    it("pending → loading: true", () => {
      const next = reducer(initialState, fetchTodos.pending("req-1"));
      expect(next.loading).toBe(true);
    });

    it("fulfilled → todos diset dan loading: false", () => {
      const todos = [
        { id: 1, title: "Task 1", completed: false },
        { id: 2, title: "Task 2", completed: true },
      ];
      const next = reducer(initialState, fetchTodos.fulfilled(todos, "req-1"));
      expect(next.loading).toBe(false);
      expect(next.todos).toEqual(todos);
    });

    it("rejected → error diset dan loading: false", () => {
      const next = reducer(
        { ...initialState, loading: true },
        // argumen ke-4 adalah payload dari rejectWithValue
        fetchTodos.rejected(null, "req-1", undefined, "Network Error"),
      );
      expect(next.loading).toBe(false);
      expect(next.error).toBe("Network Error");
    });
  });

  // --- addTodo ---
  describe("addTodo", () => {
    it("fulfilled → todo baru ditambahkan di AWAL array (unshift)", () => {
      const existing = { id: 1, title: "Lama", completed: false };
      const newTodo = { id: 201, title: "Baru", completed: false };
      const state = { ...initialState, todos: [existing] };

      const next = reducer(state, addTodo.fulfilled(newTodo, "req-1", {}));

      expect(next.todos).toHaveLength(2);
      expect(next.todos[0]).toEqual(newTodo); // baru di depan
      expect(next.todos[1]).toEqual(existing);
    });

    it("fulfilled → tidak mengubah state lain (loading, error)", () => {
      const next = reducer(
        initialState,
        addTodo.fulfilled({ id: 1, title: "T", completed: false }, "req-1", {}),
      );
      expect(next.loading).toBe(false);
      expect(next.error).toBeNull();
    });
  });

  // --- deleteTodo ---
  describe("deleteTodo", () => {
    const stateWith3 = {
      ...initialState,
      todos: [
        { id: 1, title: "Pertama", completed: false },
        { id: 2, title: "Kedua", completed: false },
        { id: 3, title: "Ketiga", completed: false },
      ],
    };

    it("fulfilled → todo dihapus dari array berdasarkan id", () => {
      const next = reducer(stateWith3, deleteTodo.fulfilled(2, "req-1", 2));
      expect(next.todos).toHaveLength(2);
      expect(next.todos.find((t) => t.id === 2)).toBeUndefined();
    });

    it("fulfilled → todo lain tidak terpengaruh", () => {
      const next = reducer(stateWith3, deleteTodo.fulfilled(2, "req-1", 2));
      expect(next.todos[0].id).toBe(1);
      expect(next.todos[1].id).toBe(3);
    });

    it("fulfilled → tidak ada perubahan jika id tidak ditemukan", () => {
      const next = reducer(stateWith3, deleteTodo.fulfilled(999, "req-1", 999));
      expect(next.todos).toHaveLength(3);
    });
  });

  // --- toggleTodo ---
  describe("toggleTodo", () => {
    it("pending → optimistic update: completed diubah sebelum respons API", () => {
      const state = {
        ...initialState,
        todos: [{ id: 1, title: "Task", completed: false }],
      };
      const action = {
        type: toggleTodo.pending.type,
        meta: { arg: { id: 1, completed: true } },
      };
      const next = reducer(state, action);
      expect(next.todos[0].completed).toBe(true);
    });

    it("pending → bisa toggle balik dari true ke false", () => {
      const state = {
        ...initialState,
        todos: [{ id: 1, title: "Task", completed: true }],
      };
      const action = {
        type: toggleTodo.pending.type,
        meta: { arg: { id: 1, completed: false } },
      };
      const next = reducer(state, action);
      expect(next.todos[0].completed).toBe(false);
    });

    it("pending → tidak mengubah todo yang id-nya tidak cocok", () => {
      const state = {
        ...initialState,
        todos: [{ id: 1, title: "Task", completed: false }],
      };
      const action = {
        type: toggleTodo.pending.type,
        meta: { arg: { id: 999, completed: true } },
      };
      const next = reducer(state, action);
      expect(next.todos[0].completed).toBe(false); // tidak berubah
    });

    it("pending → hanya mengubah todo yang sesuai di antara banyak todo", () => {
      const state = {
        ...initialState,
        todos: [
          { id: 1, title: "A", completed: false },
          { id: 2, title: "B", completed: false },
        ],
      };
      const action = {
        type: toggleTodo.pending.type,
        meta: { arg: { id: 2, completed: true } },
      };
      const next = reducer(state, action);
      expect(next.todos[0].completed).toBe(false); // tidak berubah
      expect(next.todos[1].completed).toBe(true); // berubah
    });
  });
});

// ===========================================================
// THUNK TESTS — mock API, dispatch ke store nyata
// ===========================================================
describe("todoSlice thunks", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // --- fetchTodos thunk ---
  describe("fetchTodos thunk", () => {
    it("fulfilled: mengisi state.todos dengan data dari API (max 10)", async () => {
      const apiTodos = Array.from({ length: 15 }, (_, i) => ({
        id: i + 1,
        title: `Task ${i + 1}`,
        completed: false,
      }));
      todoApi.getTodos.mockResolvedValue({ data: apiTodos });

      const store = makeStore();
      await store.dispatch(fetchTodos());

      const { todos, loading, error } = store.getState().todos;
      expect(todos).toHaveLength(10); // slice(0, 10)
      expect(loading).toBe(false);
      expect(error).toBeNull();
    });

    it("rejected: mengisi state.error jika API gagal", async () => {
      todoApi.getTodos.mockRejectedValue(new Error("Server Error"));

      const store = makeStore();
      await store.dispatch(fetchTodos());

      const { error, loading } = store.getState().todos;
      expect(error).toBe("Server Error");
      expect(loading).toBe(false);
    });
  });

  // --- addTodo thunk ---
  describe("addTodo thunk", () => {
    it("fulfilled: todo baru ditambahkan ke state", async () => {
      const newTodo = {
        id: 201,
        title: "Dari API",
        completed: false,
        userId: 1,
      };
      todoApi.createTodo.mockResolvedValue({ data: newTodo });

      const store = makeStore();
      await store.dispatch(
        addTodo({ title: "Dari API", completed: false, userId: 1 }),
      );

      expect(store.getState().todos.todos[0]).toEqual(newTodo);
    });

    it("rejected: state.todos tidak berubah jika API gagal", async () => {
      todoApi.createTodo.mockRejectedValue(new Error("Create Failed"));

      const store = makeStore();
      await store.dispatch(addTodo({ title: "Gagal" }));

      expect(store.getState().todos.todos).toHaveLength(0);
    });
  });

  // --- deleteTodo thunk ---
  describe("deleteTodo thunk", () => {
    it("fulfilled: todo dihapus dari state setelah API berhasil", async () => {
      todoApi.removeTodo.mockResolvedValue({});

      const store = makeStore();
      // Isi state dengan satu todo dulu
      store.dispatch(
        fetchTodos.fulfilled([{ id: 7, title: "Hapus", completed: false }]),
      );

      await store.dispatch(deleteTodo(7));

      expect(store.getState().todos.todos).toHaveLength(0);
    });

    it("rejected: state.todos tidak berubah jika API gagal", async () => {
      todoApi.removeTodo.mockRejectedValue(new Error("Delete Failed"));

      const store = makeStore();
      store.dispatch(
        fetchTodos.fulfilled([{ id: 7, title: "Hapus", completed: false }]),
      );

      await store.dispatch(deleteTodo(7));

      // Karena tidak ada case deleteTodo.rejected, todos tetap ada
      expect(store.getState().todos.todos).toHaveLength(1);
    });
  });

  describe("toggleTodo thunk", () => {
    it("optimistic update: completed berubah segera sebelum API merespons", async () => {
      todoApi.updateTodo.mockResolvedValue({
        data: { id: 3, title: "Toggle", completed: true },
      });
      const store = makeStore();
      store.dispatch(
        fetchTodos.fulfilled([{ id: 3, title: "Toggle", completed: false }]),
      );
      const promise = store.dispatch(toggleTodo({ id: 3, completed: true }));
      expect(store.getState().todos.todos[0].completed).toBe(true);

      await promise; 
    });
  });
});
