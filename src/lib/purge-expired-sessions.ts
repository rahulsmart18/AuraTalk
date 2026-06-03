import { connectToDatabase } from "@/lib/db/connect";
import { ChatSession, Message, Feedback } from "@/lib/db/models";
import { sessionRetentionCutoff } from "@/lib/session-retention";

export async function purgeExpiredChatSessions(userId: string): Promise<number> {
  await connectToDatabase();
  const cutoff = sessionRetentionCutoff();
  const expired = await ChatSession.find({
    userId,
    lastMessageAt: { $lt: cutoff },
  })
    .select("_id")
    .lean();

  if (!expired.length) return 0;

  const ids = expired.map((d) => d._id);
  await Message.deleteMany({ userId, sessionId: { $in: ids } });
  await Feedback.deleteMany({ userId, sessionId: { $in: ids } });

  const result = await ChatSession.deleteMany({
    userId,
    _id: { $in: ids },
  });
  return result.deletedCount ?? 0;
}
