"use client";

import { useState, useEffect } from "react";
import { updateBoard, type Board } from "@/lib/api/boards.api";
import {
	getSections,
	createSection,
	type Section as SectionType,
	deleteSectionById,
} from "@/lib/api/sections.api";
import Button from "@/_components/ui/button";
import TextInput from "@/_components/ui/text-field";
import Section from "../section/section";
import "./board.css";
import { useBoardStore } from "@/store/board.store";

const Board = ({ board }: { board: Board }) => {
	const [sectionTitle, setSectionTitle] = useState("");
	const [sections, setSections] = useState<SectionType[]>([]);

	const updateBoardInStore = useBoardStore((state) => state.updateBoard);

	const selectedBoard: Board = useBoardStore(
		(state) =>
			state.boards.find((item) => item.boardId === board.boardId) ??
			board,
	);

	const [updatedBoardName, setUpdatedBoardName] = useState<string>("");

	useEffect(() => {
		const loadSections = async () => {
			try {
				const data = await getSections({
					orgId: board.orgId,
					boardId: board.boardId,
				});

				setSections(data);
			} catch (error) {
				console.log("Failed to load sections", error);
			}
		};

		loadSections();
	}, [board.boardId, board.orgId]);

	useEffect(() => {
		const UpdateBoard = () => {
			setUpdatedBoardName(board.boardName);
		};
		UpdateBoard();
	}, [board.boardName]);

	const handleCreateSection = async () => {
		const trimmedName = sectionTitle.trim();

		if (!trimmedName) return;

		try {
			const newSection = await createSection({
				orgId: board.orgId,
				boardId: board.boardId,
				sectionTitle: trimmedName,
			});

			setSectionTitle("");
			setSections((prev) => [...prev, newSection]);
		} catch (error) {
			console.log("Couldn't create section", error);
		}
	};

	const handleDeleteSection = async (id: string) => {
		try {
			await deleteSectionById({
				orgId: board.orgId,
				boardId: board.boardId,
				sectionId: id,
			});

			setSections((prev) =>
				prev.filter((section) => section.sectionId !== id),
			);
		} catch (error) {
			console.log("Couldn't delete the section", error);
		}
	};

	const handleBoardRename = async () => {
		const trimmedName = updatedBoardName.trim();
		try {
			await updateBoard({
				orgId: board.orgId,
				boardId: board.boardId,
				boardName: trimmedName,
			});
			updateBoardInStore({
				boardId: board.boardId,
				boardName: trimmedName,
			});
		} catch (error) {
			console.log("Couldn't update the board name", error);
		}
	};

	return (
		<main className="board">
			<header className="board__header">
				<div className="board__heading">
					<span className="board__eyebrow">PROJECT BOARD</span>
					<h1 className="board__title">{selectedBoard.boardName}</h1>
					<input
						className="board__title__input"
						type="text"
						value={updatedBoardName}
						onBlur={handleBoardRename}
						onKeyDown={(e) => {
							if (e.key === "Enter") {
								e.currentTarget.blur();
							}
						}}
						onChange={(e) => setUpdatedBoardName(e.target.value)}
					/>
					<p className="board__description">
						Organize work into sections and keep progress moving.
					</p>
				</div>
				<div className="board__section-form">
					<TextInput
						aria-label="New section name"
						placeholder="Name your section"
						value={sectionTitle}
						onChange={(event) =>
							setSectionTitle(event.target.value)
						}
					/>
					<Button
						type="button"
						onClick={handleCreateSection}>
						<span aria-hidden="true">＋</span> Add section
					</Button>
				</div>
			</header>

			<section
				className="board__sections"
				aria-label="Board sections">
				{sections.length > 0 ? (
					sections.map((section) => (
						<Section
							key={section.sectionId}
							section={section}
							onDelete={handleDeleteSection}
						/>
					))
				) : (
					<div className="board__empty-state">
						<span
							className="board__empty-icon"
							aria-hidden="true">
							▧
						</span>
						<h2 className="board__empty-title">
							Add your first section
						</h2>
						<p className="board__empty-description">
							Create sections to group tasks and shape your
							workflow.
						</p>
					</div>
				)}
			</section>
		</main>
	);
};

export default Board;
