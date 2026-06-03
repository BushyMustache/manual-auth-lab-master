import { createUser, findUserByUsername, validatePassword } from "../services/user.service.js";

const loginPage = (req, res) => {
    res.render("login", {
        title: "Login",
        errors: req.query.errors || null
    });
};

const registerPage = (req, res) => {
    res.render("register", {
        title: "Register",
        errors: req.query.errors || null
    });
};

const register = async (req, res) => {
    const { username, password, confirm, role } = req.body;

    if (!username || !password || !confirm) {
        return res.redirect("/register?errors=All fields required");
    }

    if (password !== confirm) {
        return res.redirect("/register?errors=Passwords do not match");
    }

    if (role !== "user" && role !== "admin") {
        return res.redirect("/register?=errors=Invalid role");
    }

    await createUser(username, password, role);
    return res.redirect("/login");
};

const login = async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.redirect("/long?errors=All fields required");
    }

    const user = await findUserByUsername(username);
    if (!user) {
        return res.redirect("/login?errors=Invalid credentials");
    }

    const isValid = await validatePassword(password, user.password);
    if (!isValid) {
        return res.redirect("/login?errors=Invalid credentials");
    }

    req.session.user = {
        userId: user.userIdl,
        username: user.username,
        role: user.role
    };

    return res.redirect("/dashboard");
};

const isLoggedIn = (req, res, next) => {
    if (!req.user) {
        return res.redirect("/login?errors=Please log in first");
    }
    return next();
};

//wrap the middleware with a function that accepts a role
const hasRole = (role) => (req, res, next) => {
        if (!req.user || req.user.role !== role) {
            return res.redirect("/login?errors=Access denied");
        }
        return next();
    };

const logout = (req, res) => {
    req.session.destroy(() => res.redirect("/login"));
};

export default { loginPage, registerPage, register, login, isLoggedIn, hasRole, logout };