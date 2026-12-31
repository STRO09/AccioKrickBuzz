"use client";

import { useCallback, useEffect, useState } from "react";
import { useSocket } from "@/hooks/use-socket";
import { cricketClientApi } from "@/api/client/cricketClientApi";
import { CHAT_EVENTS } from "@/lib/socket/socket-events";

const MAX_MESSAGES = 200;

// History, live events and our own POST can all deliver the same message.
function merge(current, incoming) {
    const byId = new Map(current.map((message) => [message._id, message]));
    for (const message of incoming) byId.set(message._id, message);

    return [...byId.values()]
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .slice(-MAX_MESSAGES);
}

/** Must be used inside a SocketProvider. */
export function useMatchChat(matchId, initialMessages = []) {
    const { onEvent } = useSocket();
    const [messages, setMessages] = useState(initialMessages);

    useEffect(() => {
        let active = true;

        const add = (incoming) => setMessages((current) => merge(current, incoming));

        // Refetch on every (re)connect to pick up messages missed while offline.
        const offConnect = onEvent("connect", async () => {
            const res = await cricketClientApi.getChatMessages(matchId);
            const history = res.data?.data?.messages;
            if (active && history) add(history);
        });

        const offMessage = onEvent(CHAT_EVENTS.MESSAGE, ({ type, ...message }) => add([message]));

        return () => {
            active = false;
            offConnect();
            offMessage();
        };
    }, [matchId, onEvent]);

    const send = useCallback(
        async (text) => {
            const res = await cricketClientApi.sendChatMessage(matchId, { text });
            if (res.error) return { error: res.error };

            const message = res.data?.data?.message;
            if (message) setMessages((current) => merge(current, [message]));
            return { error: null };
        },
        [matchId],
    );

    return { messages, send };
}