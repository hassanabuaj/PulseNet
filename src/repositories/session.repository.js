import { redis } from "../config/redis.js";

const SESSION_TTL = 7 * 24 * 60 * 60;

function sessionKey(tokenId) {
    return `refresh:${tokenId}`;
}

export async function createSession(tokenId, userId) {

    await redis.set(
        sessionKey(tokenId),
        userId,
        {
            EX: SESSION_TTL
        }
    );
}

export async function getSession(tokenId) {

    return redis.get(
        sessionKey(tokenId)
    );
}

export async function deleteSession(tokenId) {

    return redis.del(
        sessionKey(tokenId)
    );
}

export async function rotateSession(
    oldTokenId,
    newTokenId,
    userId
) {

    const script = `
        local current = redis.call("GET", KEYS[1])

        if current ~= ARGV[1] then
            return 0
        end

        redis.call(
            "SET",
            KEYS[2],
            ARGV[1],
            "EX",
            ARGV[2]
        )

        redis.call("DEL", KEYS[1])

        return 1
    `;

    const result = await redis.eval(script, {
        keys: [
            sessionKey(oldTokenId),
            sessionKey(newTokenId)
        ],
        arguments: [
            userId,
            String(SESSION_TTL)
        ]
    });

    return result === 1;
}