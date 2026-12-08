"use client";

import { useState, useEffect } from "react";
import { DragDropProvider, type DragEndEvent } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { updateBoard, type Board } from "@/lib/api/boards.api";
import {
	getSections,
	createSection,
	type Section as SectionType,
	deleteSectionById,
} from "@/lib/api/sections.api";
import {
	createIssue,
	deleteIssue,
	getIssues,
	updateIssue,
	type Issue,
} from "@/lib/api/issue.api";
import Button from "@/_components/ui/button";
import TextInput from "@/_components/ui/text-field";
import Section from "../section/section";
import "./board.css";
import { useBoardStore } from "@/store/board.store";

const Board = ({ board }: { board: Board }) => {
	const [sectionTitle, setSectionTitle] = useState("");
	const [sections, setSections] = useState<SectionType[]>([]);
	const [issues, setIssues] = useState<Issue[]>([]);
	const [isSavingMove, setIsSavingMove] = useState(false);
	const [dragError, setDragError] = useState("");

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
		const loadBoardContent = async () => {
			try {
				// Fetch once per board; each section displays its own filtered issues.
				const [sectionData, issueData] = await Promise.all([
					getSections({
						orgId: selectedBoard.orgId,
						boardId: selectedBoard.boardId,
					}),
					getIssues({
						orgId: selectedBoard.orgId,
						boardId: selectedBoard.boardId,
					}),
				]);

				setSections(sectionData);
				setIssues(issueData);
			} catch (error) {
				console.log("Failed to load board content", error);
			}
		};

		loadBoardContent();
	}, [selectedBoard.boardId, selectedBoard.orgId]);

	const handleCreateIssue = async (sectionId: string, issueName: string) => {
		try {
			const issue = await createIssue({
				orgId: selectedBoard.orgId,
				boardId: selectedBoard.boardId,
				sectionId,
				issueName,
			});

			// Keep the UI in sync immediately after the API confirms the change.
			setIssues((prev) => [...prev, issue]);
		} catch (error) {
			console.log("Couldn't create issue", error);
			throw error;
		}
	};

	const handleUpdateIssue = async (issueId: string, issueName: string) => {
		try {
			const updatedIssue = await updateIssue({
				orgId: selectedBoard.orgId,
				boardId: selectedBoard.boardId,
				issueId,
				issueName,
			});

			setIssues((prev) =>
				prev.map((issue) =>
					issue.issueId === issueId ? updatedIssue : issue,
				),
			);
		} catch (error) {
			console.log("Couldn't update issue", error);
			throw error;
		}
	};

	const handleDeleteIssue = async (issueId: string) => {
		try {
			await deleteIssue({
				orgId: selectedBoard.orgId,
				boardId: selectedBoard.boardId,
				issueId,
			});

			setIssues((prev) => prev.filter((issue) => issue.issueId !== issueId));
		} catch (error) {
			console.log("Couldn't delete issue", error);
			throw error;
		}
	};

	const handleIssueDragEnd = async (event: DragEndEvent) => {
		if (event.canceled) return;

		const { source, target } = event.operation;
		if (!source || !target || !isSortable(source)) return;

		const issueId = String(source.id);
		const movedIssue = issues.find((issue) => issue.issueId === issueId);
		if (!movedIssue) return;

		const targetId = String(target.id);
		const destinationSectionId = targetId.startsWith("section-drop:")
			? targetId.slice("section-drop:".length)
			: String(source.group ?? source.initialGroup ?? "");
		if (!destinationSectionId) return;

		const sourceSectionId = movedIssue.sectionId;
		const sourceItems = issues
			.filter((issue) => issue.sectionId === sourceSectionId)
			.sort((a, b) => a.position - b.position);
		const destinationItems =
			destinationSectionId === sourceSectionId
				? sourceItems
				: issues
						.filter(
							(issue) => issue.sectionId === destinationSectionId,
						)
						.sort((a, b) => a.position - b.position);

		const oldIndex = sourceItems.findIndex(
			(issue) => issue.issueId === issueId,
		);
		if (oldIndex < 0) return;

		const nextSourceItems = [...sourceItems];
		const [movingIssue] = nextSourceItems.splice(oldIndex, 1);
		if (!movingIssue) return;

		let nextDestinationItems: Issue[];
		let destinationPosition: number;
		if (destinationSectionId === sourceSectionId) {
			nextDestinationItems = nextSourceItems;
			destinationPosition = targetId.startsWith("section-drop:")
				? nextDestinationItems.length
				: Math.max(0, Math.min(source.index, nextDestinationItems.length));
			nextDestinationItems.splice(destinationPosition, 0, movingIssue);
		} else {
			nextDestinationItems = [...destinationItems];
			destinationPosition = targetId.startsWith("section-drop:")
				? nextDestinationItems.length
				: Math.max(0, Math.min(source.index, nextDestinationItems.length));
			nextDestinationItems.splice(destinationPosition, 0, movingIssue);
		}

		const previousIssues = issues;
		const nextPositionById = new Map<
			string,
			{ sectionId: string; position: number }
		>();
		const addPositions = (list: Issue[], sectionId: string) => {
			list.forEach((issue, position) => {
				nextPositionById.set(issue.issueId, { sectionId, position });
			});
		};
		addPositions(nextSourceItems, sourceSectionId);
		if (destinationSectionId !== sourceSectionId) {
			addPositions(nextDestinationItems, destinationSectionId);
		}
		const nextIssues = previousIssues
			.map((issue) => {
				const placement = nextPositionById.get(issue.issueId);
				return placement ? { ...issue, ...placement } : issue;
			})
			.sort(
				(a, b) =>
					a.sectionId.localeCompare(b.sectionId) ||
					a.position - b.position,
			);

		if (
			movedIssue.sectionId === destinationSectionId &&
			movedIssue.position === destinationPosition
		) {
			return;
		}

		setIssues(nextIssues);
		setDragError("");
		setIsSavingMove(true);
		try {
			await updateIssue({
				orgId: selectedBoard.orgId,
				boardId: selectedBoard.boardId,
				issueId,
				sectionId: destinationSectionId,
				position: destinationPosition,
			});
		} catch (error) {
			console.log("Couldn't move the issue", error);
			const previousPlacementById = new Map(
				previousIssues.map((issue) => [
					issue.issueId,
					{ sectionId: issue.sectionId, position: issue.position },
				]),
			);
			setIssues((currentIssues) =>
				currentIssues
					.map((issue) => {
						const placement = previousPlacementById.get(issue.issueId);
						return placement ? { ...issue, ...placement } : issue;
					})
					.sort(
						(a, b) =>
							a.sectionId.localeCompare(b.sectionId) ||
							a.position - b.position,
					),
			);
			setDragError("Couldn't move the card. Try again.");
		} finally {
			setIsSavingMove(false);
		}
	};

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

			{dragError && (
				<p className="board__drag-error" role="alert">
					{dragError}
				</p>
			)}
			<DragDropProvider onDragEnd={handleIssueDragEnd}>
				<section
					className="board__sections"
					aria-label="Board sections">
					{sections.length > 0 ? (
						sections.map((section) => (
							<Section
								key={section.sectionId}
								section={section}
								onDelete={handleDeleteSection}
								issues={issues.filter(
									(issue) => issue.sectionId === section.sectionId,
								)}
								isDraggingDisabled={isSavingMove}
								onCreateIssue={handleCreateIssue}
								onUpdateIssue={handleUpdateIssue}
								onDeleteIssue={handleDeleteIssue}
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
			</DragDropProvider>
		</main>
	);
};

export default Board;
