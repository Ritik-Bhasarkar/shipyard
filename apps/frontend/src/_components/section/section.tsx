import React from "react";
import type { Section } from "@/lib/api/sections.api";
import Button from "@/_components/ui/button";
import "./section.css";

interface SectionProps {
	section: Section;
	onDelete: (sectionId: string) => void;
}

const Section = ({ section, onDelete }: SectionProps) => {
	return (
		<article className="board-section-card">
			<header className="board-section-card__header">
				<h2 className="board-section-card__title">
					{section.sectionTitle}
				</h2>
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
			<div className="board-section-card__content" />
		</article>
	);
};

export default Section;
