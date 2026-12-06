import { clerkClient, getAuth } from "@clerk/express";
import { desc } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";
import { db, calendarCommentsTable } from "@workspace/db";
import {
  CreateCalendarCommentBody,
  CreateCalendarCommentResponse,
  ListCalendarCommentsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function hasOwnerAccess(
  req: Request,
  res: Response,
): Promise<boolean> {
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: "Sign-in required" });
    return false;
  }

  const ownerEmail = process.env.CALENDAR_OWNER_EMAIL?.trim().toLowerCase();
  if (!ownerEmail) {
    req.log.error("Calendar owner email is not configured");
    res.status(503).json({ error: "Owner access is not configured" });
    return false;
  }

  const user = await clerkClient.users.getUser(userId);
  const email = user.emailAddresses.find(
    (address) => address.id === user.primaryEmailAddressId,
  )?.emailAddress;

  if (!email || email.toLowerCase() !== ownerEmail) {
    res.status(403).json({ error: "Owner access required" });
    return false;
  }

  return true;
}

router.get("/comments", async (req, res): Promise<void> => {
  if (!(await hasOwnerAccess(req, res))) return;

  const comments = await db
    .select()
    .from(calendarCommentsTable)
    .orderBy(desc(calendarCommentsTable.createdAt));

  res.json(ListCalendarCommentsResponse.parse(comments));
});

router.post("/comments", async (req, res): Promise<void> => {
  const parsed = CreateCalendarCommentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const message = parsed.data.message.trim();
  if (!message || message.length > 800) {
    res.status(400).json({ error: "El comentario debe tener entre 1 y 800 caracteres." });
    return;
  }

  const [comment] = await db
    .insert(calendarCommentsTable)
    .values({ day: parsed.data.day, message })
    .returning();

  res.status(201).json(CreateCalendarCommentResponse.parse(comment));
});

export default router;
