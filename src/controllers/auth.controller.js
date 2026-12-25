import * as authService from "../services/auth.service.js";

export async function register(req, res) {
    const user = await authService.register(req.body);

    res.status(201).json({
        success: true,
        data: user
    });
}

export async function login(req, res) {

    const result = await authService.login(req.body);

    setRefreshCookie(res, result.refreshToken);

    return res.status(200).json({
        success: true,
        data: {
            accessToken: result.accessToken,
            user: result.user
        }
    });
}

function refreshCookieOptions() {

    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/api/v1/auth"
    };
}

function setRefreshCookie(res, token) {

    res.cookie("refreshToken", token, {
        ...refreshCookieOptions(),
        maxAge: 7 * 24 * 60 * 60 * 1000
    });
}

export async function refresh(req, res) {

    const refreshToken = req.cookies.refreshToken;

    const result =
        await authService.refresh(refreshToken);

    setRefreshCookie(res, result.refreshToken);

    return res.status(200).json({
        success: true,
        data: {
            accessToken: result.accessToken
        }
    });
}

export async function logout(req, res) {

    const refreshToken = req.cookies.refreshToken;

    await authService.logout(refreshToken);

    res.clearCookie(
        "refreshToken",
        refreshCookieOptions()
    );

    return res.status(204).send();
}