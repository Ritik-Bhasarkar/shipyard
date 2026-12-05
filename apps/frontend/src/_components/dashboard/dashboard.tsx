"use client";

import {
	createBoard,
	deleteBoard,
	fetchBoards,
	type Board,
} from "@/lib/api/boards.api";
import Button from "@/_components/ui/button";
import TextInput from "@/_components/ui/text-field";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useBoardStore } from "@/store/board.store";
import "./dashboard.css";

export interface Organization {
	orgId: string;
	orgName: string;
	orgDescription: string | null;
	boards: Board[];
}

export interface DashboardProps {
	organization: Organization;
}

const Dashboard = ({ organization }: DashboardProps) => {
	const boards = useBoardStore((state) => state.boards);
	const setBoards = useBoardStore((state) => state.setBoards);
	const addBoards = useBoardStore((state) => state.addBoards);
	const removeBoards = useBoardStore((state) => state.removeBoard);
	const setSelectedBoard = useBoardStore((state) => state.setSelectedBoard);
	const [boardName, setBoardName] = useState("");
	const router = useRouter();

	useEffect(() => {
		const loadFetch = async () => {
			try {
				const data = await fetchBoards({ orgId: organization.orgId });
				setBoards(data);
			} catch (error) {
				console.log("Failed to Load Boards", error);
			}
		};
		loadFetch();
	}, [organization.orgId, setBoards]);

	const handleCreateBoard = async () => {
		const trimmedName = boardName.trim();

		if (!trimmedName) return;

		try {
			const newBoards = await createBoard({
				orgId: organization.orgId,
				boardName: trimmedName,
			});

			setBoardName("");
			addBoards(newBoards);
		} catch (error) {
			console.error("Couldn't create board", error);
		}
	};

	const handleDeleteBoard = async (boardId: string) => {
		try {
			await deleteBoard({ orgId: organization.orgId, boardId });

			removeBoards(boardId);
		} catch (error) {
			console.error("Couldn't delete board", error);
		}
	};

	return (
		<main className="dashboard">
			<header className="dashboard__header">
				<div className="dashboard__organization">
					<span className="dashboard__eyebrow">WORKSPACE</span>
					<h1 className="dashboard__title">{organization.orgName}</h1>
					{organization.orgDescription && (
						<p className="dashboard__description">
							{organization.orgDescription}
						</p>
					)}
				</div>
			</header>

			<section
				className="dashboard__boards"
				aria-labelledby="boards-title">
				<div className="dashboard__section-header">
					<div>
						<h2
							className="dashboard__section-title"
							id="boards-title">
							Your boards
						</h2>
						<p className="dashboard__section-description">
							Plan projects and keep your team in sync.
						</p>
					</div>
					<span className="dashboard__board-count">
						{boards.length}{" "}
						{boards.length === 1 ? "board" : "boards"}
					</span>
				</div>

				<div className="dashboard__create-board">
					<TextInput
						id="new-board-name"
						aria-label="New board name"
						value={boardName}
						onChange={(event) => setBoardName(event.target.value)}
						placeholder="Give your board a name"
					/>
					<Button
						type="button"
						onClick={handleCreateBoard}>
						<span aria-hidden="true">＋</span> Create board
					</Button>
				</div>

				{boards.length > 0 ? (
					<div className="dashboard__board-grid">
						{boards.map((board) => (
							<article
								className="dashboard__board-card"
								key={board.boardId}>
								<Button
									className="dashboard__board-open"
									variant="ghost"
									type="button"
									aria-label={`Open ${board.boardName}`}
									onClick={() => {
										setSelectedBoard(board.boardId);
										router.push(
											`/o/${organization.orgId}/b/${board.boardId}`,
										);
									}}>
									<span
										className="dashboard__board-icon"
										aria-hidden="true">
										▦
									</span>
									<span className="dashboard__board-name">
										{board.boardName}
									</span>
									<span
										className="dashboard__board-arrow"
										aria-hidden="true">
										↗
									</span>
								</Button>
								<Button
									className="dashboard__board-delete"
									variant="ghost"
									type="button"
									aria-label={`Delete ${board.boardName}`}
									onClick={() =>
										handleDeleteBoard(board.boardId)
									}>
									Delete
								</Button>
							</article>
						))}
					</div>
				) : (
					<div className="dashboard__empty-state">
						<span
							className="dashboard__empty-icon"
							aria-hidden="true">
							▧
						</span>
						<h3 className="dashboard__empty-title">
							Start with a board
						</h3>
						<p className="dashboard__empty-description">
							Create your first board to organize ideas, tasks,
							and projects.
						</p>
					</div>
				)}
			</section>
		</main>
	);
};

export default Dashboard;
