import React from "react";
import type { Section } from "@/lib/api/sections.api";

interface SectionProps {
	section: Section;
	onDelete: (sectionId: string) => void;
}

const Section = ({ section, onDelete }: SectionProps) => {
	return (
		<div
			style={{
				border: "1px solid red",
				display: "flex",
				alignItems: "center",
				flexDirection: "column",
			}}>
			<div>
				<span>{section.sectionTitle}</span>
				<button onClick={() => onDelete(section.sectionId)}>
					Delete
				</button>
			</div>

			<div style={{ minWidth: "200px", minHeight: "300px" }}></div>
		</div>
	);
};

export default Section;
