import { prisma } from "db/client";

export function createIssue(
	issueName: string,
	issueDescription: string | undefined,
	boardId: string,
	sectionId: string,
	orgId: string,
) {
	return prisma.section
		.findFirst({
			where: { sectionId, boardId, board: { orgId } },
			select: { sectionId: true },
		})
		.then(async (section) => {
			if (!section) return null;
			const lastIssue = await prisma.issue.aggregate({
				where: { sectionId },
				_max: { position: true },
			});
			const position = (lastIssue._max.position ?? -1) + 1;
			return prisma.issue.create({
				data: {
					issueName,
					issueDescription,
					boardId,
					sectionId,
					position,
				},
			});
		});
}

export function getIssues(boardId: string, orgId: string) {
	return prisma.issue.findMany({
		where: { boardId, board: { orgId } },
		orderBy: [
			{ sectionId: "asc" },
			{ position: "asc" },
			{ issueId: "asc" },
		],
		include: {
			assignees: true,
			comments: true,
		},
	});
}
export function getIssueById(issueId: string, boardId: string, orgId: string) {
	return prisma.issue.findFirst({
		where: { issueId, boardId, board: { orgId } },
		include: {
			assignees: true,
			comments: true,
		},
	});
}

export function updateIssue(
	issueId: string,
	boardId: string,
	orgId: string,
	data: {
		issueName?: string;
		issueDescription?: string;
		sectionId?: string;
		position?: number;
	},
) {
	return getIssueById(issueId, boardId, orgId).then(async (issue) => {
		if (!issue) return null;

		const destinationSectionId = data.sectionId ?? issue.sectionId;

		//Updating the section if section is changed
		if (destinationSectionId !== issue.sectionId) {
			const destinationSection = await prisma.section.findFirst({
				where: {
					sectionId: destinationSectionId,
					boardId,
					board: { orgId },
				},
				select: { sectionId: true },  //select insure only sectionId is retried (not every field)
			});
			if (!destinationSection) return null;
		}

		const placementChanged =
			data.sectionId !== undefined || data.position !== undefined; //check if placement is changed

		if (!placementChanged) {
			return prisma.issue.update({ where: { issueId }, data });
		}

		return prisma.$transaction(async (transaction) => {

			const destinationIssues = await transaction.issue.findMany({
				where: { sectionId: destinationSectionId, boardId },
				orderBy: [{ position: "asc" }, { issueId: "asc" }],
				select: { issueId: true },
			});
			
			const orderedDestinationIds = destinationIssues
				.map(({ issueId: currentIssueId }) => currentIssueId)
				.filter((currentIssueId) => currentIssueId !== issueId);
			const position = Math.min(
				data.position ?? orderedDestinationIds.length,
				orderedDestinationIds.length,
			);
			orderedDestinationIds.splice(position, 0, issueId);

			if (destinationSectionId !== issue.sectionId) {
				const sourceIssues = await transaction.issue.findMany({
					where: { sectionId: issue.sectionId, boardId },
					orderBy: [{ position: "asc" }, { issueId: "asc" }],
					select: { issueId: true },
				});
				for (const [index, sourceIssue] of sourceIssues
					.filter(({ issueId: currentIssueId }) => currentIssueId !== issueId)
					.entries()) {
					await transaction.issue.update({
						where: { issueId: sourceIssue.issueId },
						data: { position: index },
					});
				}
			}

			for (const [index, destinationIssueId] of orderedDestinationIds.entries()) {
				await transaction.issue.update({
					where: { issueId: destinationIssueId },
					data:
						destinationIssueId === issueId
							? {
								...data,
								sectionId: destinationSectionId,
								position: index,
							}
							: { position: index },
				});
			}

			return transaction.issue.findUniqueOrThrow({ where: { issueId } });
		});
	});
}

export function deleteIssue(issueId: string, boardId: string, orgId: string) {
	return getIssueById(issueId, boardId, orgId).then((issue) => {
		if (!issue) return null;
		return prisma.issue.delete({ where: { issueId } });
	});
}
