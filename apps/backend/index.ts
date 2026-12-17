import express from "express";
import cookieParser from "cookie-parser";
import organizationRoutes from "./routes/organization.route";
import boardRoutes from "./routes/board.route";
import sectionRoutes from "./routes/section.route";
import issueRoutes from "./routes/issue.route";
import commentRoutes from "./routes/comment.route";
import authRoutes from "./routes/auth.route";
import { errorHandler, notFoundHandler } from "./middleware/error-handler";
import { authenticate } from "./middleware/auth.middleware";

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use((req, res, next) => {
	res.header("Access-Control-Allow-Origin", "http://localhost:3000");
	res.header("Access-Control-Allow-Credentials", "true");
	res.header(
		"Access-Control-Allow-Methods",
		"GET,POST,PUT,PATCH,DELETE,OPTIONS",
	);
	res.header("Access-Control-Allow-Headers", "Content-Type");

	if (req.method === "OPTIONS") {
		return res.sendStatus(204);
	}
	res.header("Access-Control-Max-Age", "5");

	next();
});

app.use("/auth", authRoutes);
app.use("/organization", organizationRoutes);
app.use("/organizations/:orgId/boards", authenticate, boardRoutes);
app.use(
	"/organizations/:orgId/boards/:boardId/sections",
	authenticate,
	sectionRoutes,
);
app.use(
	"/organizations/:orgId/boards/:boardId/issues",
	authenticate,
	issueRoutes,
);
app.use(
	"/organizations/:orgId/boards/:boardId/issues/:issueId/comments",
	authenticate,
	commentRoutes,
);

app.use(notFoundHandler);
app.use(errorHandler);

const port = Number(Bun.env.PORT ?? 3001);

app.listen(port, () => {
	console.log(`Server running on http://localhost:${port}`);
});
