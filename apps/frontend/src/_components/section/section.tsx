"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useDroppable } from "@dnd-kit/react";
import { useSortable } from "@dnd-kit/react/sortable";
import type { Section } from "@/lib/api/sections.api";
import type { Issue } from "@/lib/api/issue.api";
import Button from "@/_components/ui/button";
import TextInput from "@/_components/ui/text-field";
import "./section.css";

const SortableIssue = ({
	issueId,
	issueName,
	sectionId,
	index,
	disabled,
	children,
}: {
	issueId: string;
	issueName: string;
	sectionId: string;
	index: number;
	disabled: boolean;
	children: ReactNode;
}) => {
	const { ref, handleRef, isDragging } = useSortable({
		id: issueId,
		index,
		group: sectionId,
		type: "issue",
		accept: "issue",
		disabled,
	});

	return (
		<li
			ref={ref}
			className={`board-section-card__issue${isDragging ? " board-section-card__issue--dragging" : ""}`}>
			<button
				ref={handleRef}
				className="board-section-card__drag-handle"
				type="button"
				aria-label={`Move ${issueName}`}>
				<span aria-hidden="true">⠿</span>
			</button>
			{children}
		</li>
	);
};

interface SectionProps {
	section: Section;
	issues: Issue[];
	isDraggingDisabled: boolean;
	onDelete: (sectionId: string) => void;
	onCreateIssue: (sectionId: string, issueName: string) => Promise<void>;
	onUpdateIssue: (issueId: string, issueName: string) => Promise<void>;
	onDeleteIssue: (issueId: string) => Promise<void>;
}

const Section = ({
	section,
	issues,
	isDraggingDisabled,
	onDelete,
	onCreateIssue,
	onUpdateIssue,
	onDeleteIssue,
}: SectionProps) => {
	const { ref: dropRef, isDropTarget } = useDroppable({
		id: `section-drop:${section.sectionId}`,
		type: "section",
		accept: "issue",
		// Give card targets priority over this section-wide drop surface.
		collisionPriority: 1,
	});
	const [newIssueName, setNewIssueName] = useState("");
	const [editingIssueId, setEditingIssueId] = useState<string | null>(null);
	const [editingIssueName, setEditingIssueName] = useState("");
	const [isAddingIssue, setIsAddingIssue] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	const [errorMessage, setErrorMessage] = useState("");

	const handleCreateIssue = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const issueName = newIssueName.trim();
		if (!issueName) return;

		setIsSaving(true);
		setErrorMessage("");
		try {
			await onCreateIssue(section.sectionId, issueName);
			// Keep the draft when the API fails so the user can retry it.
			setNewIssueName("");
		} catch {
			setErrorMessage("Couldn't add the issue. Try again.");
		} finally {
			setIsSaving(false);
		}
	};

	const handleUpdateIssue = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const issueName = editingIssueName.trim();
		if (!issueName || !editingIssueId) return;

		setIsSaving(true);
		setErrorMessage("");
		try {
			await onUpdateIssue(editingIssueId, issueName);
			setEditingIssueId(null);
		} catch {
			setErrorMessage("Couldn't save the issue. Try again.");
		} finally {
			setIsSaving(false);
		}
	};

	const handleDeleteIssue = async (issueId: string) => {
		setIsSaving(true);
		setErrorMessage("");
		try {
			await onDeleteIssue(issueId);
		} catch {
			setErrorMessage("Couldn't delete the issue. Try again.");
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<article className="board-section-card">
			<header className="board-section-card__header">
				<div className="board-section-card__heading">
					<h2 className="board-section-card__title">
						{section.sectionTitle}
					</h2>
					<span
						className="board-section-card__count"
						aria-label={`${issues.length} ${issues.length === 1 ? "issue" : "issues"}`}>
						{issues.length}{" "}
						{issues.length === 1 ? "issue" : "issues"}
					</span>
				</div>
				{!section.isDefault && (
					<Button
						className="board-section-card__delete"
						variant="ghost"
						type="button"
						aria-label={`Delete ${section.sectionTitle}`}
						onClick={() => onDelete(section.sectionId)}>
						Delete
					</Button>
				)}
			</header>

			{isAddingIssue ? (
				<form
					className="board-section-card__create-form"
					onSubmit={handleCreateIssue}>
					<TextInput
						autoFocus
						aria-label={`New issue in ${section.sectionTitle}`}
						placeholder="Enter a title for this card..."
						value={newIssueName}
						onChange={(event) =>
							setNewIssueName(event.target.value)
						}
						onKeyDown={(event) => {
							if (event.key === "Escape") {
								setIsAddingIssue(false);
								setNewIssueName("");
							}
						}}
					/>
					<div className="board-section-card__create-actions">
						<Button
							className="board-section-card__add"
							type="submit"
							disabled={isSaving || !newIssueName.trim()}>
							Add card
						</Button>
						<Button
							className="board-section-card__cancel-add"
							variant="ghost"
							type="button"
							disabled={isSaving}
							onClick={() => {
								setIsAddingIssue(false);
								setNewIssueName("");
							}}>
							Cancel
						</Button>
					</div>
				</form>
			) : (
				<Button
					className="board-section-card__add-trigger"
					variant="secondary"
					type="button"
					onClick={() => setIsAddingIssue(true)}>
					<span aria-hidden="true">＋</span> Add a card
				</Button>
			)}

			<div
				ref={dropRef}
				className={`board-section-card__content${
					isDropTarget ? " board-section-card__content--drop-target" : ""
				}`}>
				{issues.length ? (
					<ul
						className="board-section-card__issues"
						aria-label={`${section.sectionTitle} issues`}>
						{issues.map((issue, index) => (
							<SortableIssue
								key={issue.issueId}
								issueId={issue.issueId}
								issueName={issue.issueName}
								sectionId={section.sectionId}
								index={index}
								disabled={isDraggingDisabled}>
								{editingIssueId === issue.issueId ? (
									<form
										className="board-section-card__edit-form"
										onSubmit={handleUpdateIssue}>
										<TextInput
											autoFocus
											aria-label="Issue title"
											value={editingIssueName}
											onChange={(event) =>
												setEditingIssueName(
													event.target.value,
												)
											}
										/>
										<div className="board-section-card__issue-actions">
											<Button
												type="submit"
												disabled={
													isSaving ||
													!editingIssueName.trim()
												}>
												Save
											</Button>
											<Button
												variant="ghost"
												type="button"
												disabled={isSaving}
												onClick={() =>
													setEditingIssueId(null)
												}>
												Cancel
											</Button>
										</div>
									</form>
								) : (
									<>
										<span
											className="board-section-card__issue-mark"
											aria-hidden="true"
										/>
										<div className="board-section-card__issue-copy">
											<span className="board-section-card__issue-title">
												{issue.issueName}
											</span>
											{issue.issueDescription && (
												<p className="board-section-card__issue-description">
													{issue.issueDescription}
												</p>
											)}
										</div>
										{/* <div className="board-section-card__issue-actions">
											<Button
												className="board-section-card__issue-action"
												variant="ghost"
												type="button"
												disabled={isSaving}
												onClick={() => {
													setEditingIssueId(issue.issueId);
													setEditingIssueName(issue.issueName);
													setErrorMessage("");
												}}
											>
												Edit
											</Button>
											<Button
												className="board-section-card__issue-action board-section-card__issue-delete"
												variant="ghost"
												type="button"
												disabled={isSaving}
												aria-label={`Delete ${issue.issueName}`}
												onClick={() =>
													handleDeleteIssue(issue.issueId)
												}
											>
												Delete
											</Button>
										</div> */}
									</>
								)}
							</SortableIssue>
						))}
					</ul>
				) : (
					<p className="board-section-card__empty">
						No issues yet. Add one to get started.
					</p>
				)}
			</div>

			{errorMessage && (
				<p
					className="board-section-card__error"
					role="alert">
					{errorMessage}
				</p>
			)}
		</article>
	);
};

export default Section;
