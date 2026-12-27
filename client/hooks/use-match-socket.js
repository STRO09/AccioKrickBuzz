"use client";

import { useEffect, useState } from "react";
import { useSocket } from "@/hooks/use-socket";

/** @param cursor ref with the last seq received */
export function useMatchSocket(cursor) {
    const { connected, onEvent } = useSocket();
    const [balls, setBalls] = useState([]);

    useEffect(() => {
        let hasConnected = false;
        let catchingUp = false;
        let timer = null;
        const queue = [];
        const show = (ball) => setBalls((previous) => [...previous, ball]);

        function play() {
            const ball = queue.shift();
            if (!ball) return (timer = null);
            show(ball);
            timer = setTimeout(play, queue.length ? 300 : 0);
        }

        const offConnect = onEvent("connect", () => {
            catchingUp = hasConnected;
            hasConnected = true;
        });

        const offBall = onEvent("ball", (ball) => {
            if (ball.seq <= cursor.current) return;
            cursor.current = ball.seq;
            if (!catchingUp) return show(ball);
            queue.push(ball);
            if (!timer) play();
        });

        return () => {
            offConnect();
            offBall();
            clearTimeout(timer);
        };
    }, [onEvent, cursor]);

    return { balls, connected };
}