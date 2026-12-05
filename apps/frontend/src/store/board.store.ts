import { create } from "zustand";
import type { Board } from "@/lib/api/boards.api";

interface UpdateBoardProps {
	boardId: string;
	boardName: string;
}

interface BoardState {
	boards: Board[];
	selectedBoardId: string | null;

	setBoards: (boards: Board[]) => void;
	addBoards: (board: Board) => void;
	setSelectedBoard: (boardId: string | null) => void;
	updateBoard: (params: UpdateBoardProps) => void;
	removeBoard: (boardId: string) => void;
}

export const useBoardStore = create<BoardState>((set) => ({
	boards: [],
	selectedBoardId: null,
	setBoards: (boards) => set({ boards }),
	addBoards: (newBoard) =>
		set((state) => ({
			boards: [...state.boards, newBoard],
		})),
	setSelectedBoard: (boardId) => set({ selectedBoardId: boardId }),
	updateBoard: ({ boardId, boardName }) =>
		set((state) => ({
			boards: state.boards.map((board) =>
				board.boardId === boardId ? { ...board, boardName } : board,
			),
		})),
	removeBoard: (boardId) =>
		set((state) => ({
			boards: state.boards.filter((board) => board.boardId !== boardId),
		})),
}));
