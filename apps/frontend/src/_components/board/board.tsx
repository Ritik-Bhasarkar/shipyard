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

	const setBoard = useBoardStore((state) => state.setBoard);
	const updateBoardInStore = useBoardStore((state) => state.updateBoard);

	// CHANGED: Subscribe to the specific board instead of the entire array
	const selectedBoard = useBoardStore(
		(state) =>
			state.boards.find((item) => item.boardId === board.boardId) ??
			board,
	);

	const [updatedBoardName, setUpdatedBoardName] = useState(
		selectedBoard.boardName,
	);
	const [isEditing, setIsEditing] = useState(false);

	// CHANGED: Initialize Zustand with the server-fetched board
	useEffect(() => {
		setBoard(board);
	}, [board, setBoard]);

	useEffect(() => {
		const loadSections = async () => {
			try {
				const data = await getSections({
					orgId: selectedBoard.orgId,
					boardId: selectedBoard.boardId,
				});

				setSections(data);
			} catch (error) {
				console.log("Failed to load sections", error);
			}
		};

		loadSections();
	}, [selectedBoard.boardId, selectedBoard.orgId]);

	const handleCreateSection = async () => {
		const trimmedName = sectionTitle.trim();

		if (!trimmedName) return;

		try {
			const newSection = await createSection({
				orgId: selectedBoard.orgId,
				boardId: selectedBoard.boardId,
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
				orgId: selectedBoard.orgId,
				boardId: selectedBoard.boardId,
				sectionId: id,
			});

			setSections((prev) =>
				prev.filter((section) => section.sectionId !== id),
			);
		} catch (error) {
			console.log("Couldn't delete the section", error);
		}
	};

	const handleStartEditing = () => {
		setUpdatedBoardName(selectedBoard.boardName);
		setIsEditing(true);
	};

	const handleBoardRename = async () => {
		const trimmedName = updatedBoardName.trim();

		setIsEditing(false);

		if (!trimmedName) {
			setUpdatedBoardName(selectedBoard.boardName);
			return;
		}

		if (trimmedName === selectedBoard.boardName) return;

		try {
			// First persist the change in the backend
			await updateBoard({
				orgId: selectedBoard.orgId,
				boardId: selectedBoard.boardId,
				boardName: trimmedName,
			});

			// Then update Zustand
			updateBoardInStore({
				boardId: selectedBoard.boardId,
				boardName: trimmedName,
			});
		} catch (error) {
			console.log("Couldn't update the board name", error);

			// Restore the previous name if API fails
			setUpdatedBoardName(selectedBoard.boardName);
		}
	};

	return (
		<main className="board">
			<header className="board__header">
				<div
					className="board__heading"
					onClick={!isEditing ? handleStartEditing : undefined}>
					<span className="board__eyebrow">
						PROJECT BOARD
					</span>

					{isEditing ? (
						<input
							autoFocus
							className="board__title__input"
							type="text"
							value={updatedBoardName}
							onChange={(e) =>
								setUpdatedBoardName(e.target.value)
							}
							onBlur={handleBoardRename}
							onKeyDown={(e) => {
								if (e.key === "Enter") {
									e.currentTarget.blur();
								}
							}}
						/>
					) : (
						<h1 className="board__title">
							{selectedBoard.boardName}
						</h1>
					)}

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
