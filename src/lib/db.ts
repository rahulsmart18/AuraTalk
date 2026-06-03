import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/connect";
import {
  ChatSession,
  Message,
  Feedback,
  Profile,
} from "@/lib/db/models";
import {
  ChatMessage,
  ChatSessionListItem,
  ConversationStyle,
  normalizeConversationStyle,
  normalizePartnerGender,
  OnboardingData,
  PartnerGender,
  ScenarioId,
} from "@/types/chat";
import { purgeExpiredChatSessions } from "@/lib/purge-expired-sessions";
import { generateSessionTitle, previewFromMessage } from "@/lib/session-titles";
import { sessionWelcomeMessage } from "@/lib/session-welcome";
import { randomId } from "@/lib/utils";

const DEFAULT_MESSAGE_LIMIT = 200;

function isValidId(id: string): boolean {
  return mongoose.isValidObjectId(id);
}

export async function createChatSession(input: {
  userId: string;
  onboarding: OnboardingData;
  conversationStyle: ConversationStyle;
  partnerGender?: PartnerGender;
  scenarioId?: ScenarioId;
  title?: string;
}): Promise<string> {
  await connectToDatabase();
  const scenarioId = input.scenarioId ?? "friendly";
  const title = input.title?.trim() || generateSessionTitle(scenarioId);
  const partnerGender = normalizePartnerGender(
    input.partnerGender ?? input.onboarding.partnerGender,
  );
  const doc = await ChatSession.create({
    userId: input.userId,
    userName: input.onboarding.name,
    userAge: input.onboarding.age,
    personality: input.conversationStyle,
    partnerGender,
    scenarioId,
    title,
    onboarding: input.onboarding,
    preview: "",
    messageCount: 0,
    lastMessageAt: new Date(),
  });
  return doc._id.toString();
}

export async function createChatSessionWithWelcome(input: {
  userId: string;
  onboarding: OnboardingData;
  conversationStyle: ConversationStyle;
  partnerGender?: PartnerGender;
  scenarioId?: ScenarioId;
  title?: string;
}): Promise<{ sessionId: string; welcome: ChatMessage; meta: ChatSessionListItem }> {
  const scenarioId = input.scenarioId ?? "friendly";
  const partnerGender = normalizePartnerGender(
    input.partnerGender ?? input.onboarding.partnerGender,
  );
  const sessionId = await createChatSession({ ...input, scenarioId, partnerGender });
  const welcome: ChatMessage = {
    id: randomId(),
    role: "assistant",
    content: sessionWelcomeMessage(
      input.onboarding.name,
      scenarioId,
      input.conversationStyle,
      partnerGender,
    ),
    createdAt: new Date().toISOString(),
  };
  await saveMessage(sessionId, input.userId, welcome);
  await touchChatSession(sessionId, input.userId, welcome.content, 1);
  const meta = await getChatSessionMeta(sessionId, input.userId);
  if (!meta) throw new Error("Failed to load created session");
  return { sessionId, welcome, meta };
}

function mapSessionListItem(doc: {
  _id: mongoose.Types.ObjectId;
  title?: string;
  scenarioId?: string;
  personality: string;
  partnerGender?: string;
  pinned?: boolean;
  preview?: string;
  messageCount?: number;
  createdAt?: Date;
  updatedAt?: Date;
  lastMessageAt?: Date;
}): ChatSessionListItem {
  return {
    id: String(doc._id),
    title: doc.title ?? "Practice session",
    scenarioId: (doc.scenarioId ?? "friendly") as ScenarioId,
    conversationStyle: normalizeConversationStyle(doc.personality),
    partnerGender: normalizePartnerGender(doc.partnerGender),
    pinned: Boolean(doc.pinned),
    preview: doc.preview ?? "",
    messageCount: doc.messageCount ?? 0,
    createdAt: new Date(doc.createdAt ?? Date.now()).toISOString(),
    updatedAt: new Date(doc.updatedAt ?? Date.now()).toISOString(),
    lastMessageAt: new Date(doc.lastMessageAt ?? doc.updatedAt ?? Date.now()).toISOString(),
  };
}

export async function listUserChatSessions(
  userId: string,
  limit = 50,
): Promise<ChatSessionListItem[]> {
  await connectToDatabase();
  await purgeExpiredChatSessions(userId);
  const docs = await ChatSession.find({ userId })
    .sort({ pinned: -1, lastMessageAt: -1 })
    .limit(limit)
    .lean();
  return docs.map(mapSessionListItem);
}

export async function getChatSessionMeta(
  sessionId: string,
  userId: string,
): Promise<ChatSessionListItem | null> {
  if (!isValidId(sessionId)) return null;
  await connectToDatabase();
  const doc = await ChatSession.findOne({ _id: sessionId, userId }).lean();
  if (!doc) return null;
  return mapSessionListItem(doc);
}

export async function updateChatSession(
  sessionId: string,
  userId: string,
  patch: {
    title?: string;
    pinned?: boolean;
    conversationStyle?: ConversationStyle;
    partnerGender?: PartnerGender;
    scenarioId?: ScenarioId;
  },
): Promise<ChatSessionListItem | null> {
  if (!isValidId(sessionId)) return null;
  await connectToDatabase();
  const $set: Record<string, unknown> = {};
  if (patch.title !== undefined) $set.title = patch.title;
  if (patch.pinned !== undefined) $set.pinned = patch.pinned;
  if (patch.scenarioId !== undefined) $set.scenarioId = patch.scenarioId;
  if (patch.conversationStyle !== undefined) {
    $set.personality = patch.conversationStyle;
  }
  if (patch.partnerGender !== undefined) $set.partnerGender = patch.partnerGender;
  const doc = await ChatSession.findOneAndUpdate(
    { _id: sessionId, userId },
    { $set },
    { new: true },
  ).lean();
  return doc ? mapSessionListItem(doc) : null;
}

export async function deleteChatSession(
  sessionId: string,
  userId: string,
): Promise<boolean> {
  if (!isValidId(sessionId)) return false;
  await connectToDatabase();
  const owned = await ChatSession.findOne({ _id: sessionId, userId }).select("_id").lean();
  if (!owned) return false;
  await Message.deleteMany({ sessionId, userId });
  await Feedback.deleteMany({ sessionId, userId });
  await ChatSession.deleteOne({ _id: sessionId, userId });
  return true;
}

export async function touchChatSession(
  sessionId: string,
  userId: string,
  lastMessage: string,
  addedCount = 2,
): Promise<void> {
  if (!isValidId(sessionId)) return;
  await connectToDatabase();
  await ChatSession.updateOne(
    { _id: sessionId, userId },
    {
      $set: {
        preview: previewFromMessage(lastMessage),
        lastMessageAt: new Date(),
      },
      $inc: { messageCount: addedCount },
    },
  );
}

/** Returns the session id when it belongs to the user, otherwise null. */
export async function getOwnedSession(
  sessionId: string,
  userId: string,
): Promise<string | null> {
  if (!isValidId(sessionId)) return null;
  await connectToDatabase();
  const doc = await ChatSession.findOne({ _id: sessionId, userId })
    .select("_id")
    .lean();
  return doc ? String(doc._id) : null;
}

export async function saveMessage(
  sessionId: string,
  userId: string,
  message: ChatMessage,
): Promise<void> {
  if (!isValidId(sessionId)) return;
  await connectToDatabase();
  await Message.create({
    sessionId,
    userId,
    role: message.role,
    content: message.content,
    createdAt: message.createdAt ? new Date(message.createdAt) : new Date(),
  });
}

export async function saveMessagePair(
  sessionId: string,
  userId: string,
  userMessage: ChatMessage,
  assistantMessage: ChatMessage,
): Promise<void> {
  await saveMessage(sessionId, userId, userMessage);
  await saveMessage(sessionId, userId, assistantMessage);
  await touchChatSession(sessionId, userId, assistantMessage.content, 2);
}

export async function listMessages(
  sessionId: string,
  userId: string,
  limit = DEFAULT_MESSAGE_LIMIT,
): Promise<ChatMessage[]> {
  if (!isValidId(sessionId)) return [];
  await connectToDatabase();

  // Fetch the newest `limit` messages, then return them in chronological order.
  const docs = await Message.find({ sessionId, userId })
    .select("role content createdAt")
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  return docs
    .reverse()
    .map((m) => ({
      id: String(m._id),
      role: m.role as ChatMessage["role"],
      content: m.content,
      createdAt: new Date(m.createdAt as unknown as string).toISOString(),
    }));
}

export async function saveFeedback(input: {
  sessionId: string;
  userId: string;
  feedback: unknown;
}): Promise<void> {
  if (!isValidId(input.sessionId)) return;
  await connectToDatabase();
  await Feedback.create({
    sessionId: input.sessionId,
    userId: input.userId,
    payload: input.feedback,
  });
}

export async function upsertProfile(input: {
  userId: string;
  email: string;
  onboarding: OnboardingData;
}): Promise<void> {
  await connectToDatabase();
  await Profile.findOneAndUpdate(
    { userId: input.userId },
    {
      userId: input.userId,
      email: input.email,
      name: input.onboarding.name,
      age: input.onboarding.age,
      socialPresence: input.onboarding.socialPresence ?? "neutral",
      partnerGender: normalizePartnerGender(input.onboarding.partnerGender),
      conversationStyle: normalizeConversationStyle(
        (input.onboarding as { conversationStyle?: string }).conversationStyle,
      ),
      traits: input.onboarding.traits,
      communicationLevel: input.onboarding.communicationLevel,
      confidenceLevel: input.onboarding.confidenceLevel,
      biggestChallenge: input.onboarding.biggestChallenge,
      recentSituation: input.onboarding.recentSituation,
      goal: input.onboarding.goal,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
}

export async function getProfileOnboarding(
  userId: string,
): Promise<OnboardingData | null> {
  await connectToDatabase();
  const doc = await Profile.findOne({ userId })
    .select(
      "name age socialPresence partnerGender conversationStyle traits communicationLevel confidenceLevel biggestChallenge recentSituation goal",
    )
    .lean();

  if (!doc) return null;

  return {
    name: doc.name,
    age: doc.age,
    partnerGender: normalizePartnerGender(doc.partnerGender),
    socialPresence:
      (doc.socialPresence as OnboardingData["socialPresence"]) ?? "neutral",
    traits: doc.traits ?? [],
    communicationLevel: doc.communicationLevel as OnboardingData["communicationLevel"],
    confidenceLevel: doc.confidenceLevel as OnboardingData["confidenceLevel"],
    biggestChallenge: doc.biggestChallenge ?? "",
    recentSituation: doc.recentSituation ?? "",
    goal: doc.goal ?? "",
  };
}
