import { ROOT_URL } from "@/root.url";

export interface Issue {
	issueId: string;
	issueName: string;
	issueDescription: string | null;
	boardId: string;
	sectionId: string;
	position: number;
}

type IssueScope = {
	orgId: string;
	boardId: string;
};

type IssueParams = IssueScope & {
	issueId: string;
};

export async function createIssue({
	orgId,
	boardId,
	issueName,
	issueDescription,
	sectionId,
}: IssueScope & {
	issueName: string;
	issueDescription?: string;
	sectionId: string;
}): Promise<Issue> {
	const response = await fetch(
		`${ROOT_URL}/organizations/${orgId}/boards/${boardId}/issues`,
		{
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({ issueName, issueDescription, sectionId }),
		},
	);

	if (!response.ok) {
		throw new Error("Failed to create issue");
	}

	return response.json();
}

export async function getIssues({
	orgId,
	boardId,
}: IssueScope): Promise<Issue[]> {
	const response = await fetch(
		`${ROOT_URL}/organizations/${orgId}/boards/${boardId}/issues`,
	);

	if (!response.ok) {
		throw new Error("Failed to fetch issues");
	}

	return response.json();
}

export async function getIssueById({
	orgId,
	boardId,
	issueId,
}: IssueParams): Promise<Issue> {
	const response = await fetch(
		`${ROOT_URL}/organizations/${orgId}/boards/${boardId}/issues/${issueId}`,
	);

	if (!response.ok) {
		throw new Error("Failed to fetch issue");
	}

	return response.json();
}

export async function updateIssue({
	orgId,
	boardId,
	issueId,
	...updates
}: IssueParams & {
	issueName?: string;
	issueDescription?: string;
	sectionId?: string;
	position?: number;
}): Promise<Issue> {
	const response = await fetch(
		`${ROOT_URL}/organizations/${orgId}/boards/${boardId}/issues/${issueId}`,
		{
			method: "PATCH",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(updates),
		},
	);

	if (!response.ok) {
		throw new Error("Failed to update issue");
	}

	return response.json();
}

export async function deleteIssue({
	orgId,
	boardId,
	issueId,
}: IssueParams): Promise<void> {
	const response = await fetch(
		`${ROOT_URL}/organizations/${orgId}/boards/${boardId}/issues/${issueId}`,
		{
			method: "DELETE",
		},
	);

	if (!response.ok) {
		throw new Error("Failed to delete issue");
	}
}
