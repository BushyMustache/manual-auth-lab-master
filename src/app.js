import express from 'express';
import defaultRouter from './routers/routes.js';
import session from 'express-session';

// Configure Express.js app
const app = express();

// Enable sessions FIRST
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));

// View engine
app.set("view engine", "ejs");
app.set("views", "src/views");

// Static directories
app.use(express.static('public'));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Attack user to every request SECOND
app.use((req, res, next) => {
    if (req.session.user) {
        req.user = req.session.user;
        console.log(req.user);
    } else {
        req.user = null;
    }
    next();
});

// Routers
app.use("/", defaultRouter);

export default app;