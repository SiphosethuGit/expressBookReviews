const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username) => {
    // returns boolean - check if username is valid (not already taken)
    return users.some(user => user.username === username);
}

const authenticatedUser = (username, password) => {
    // returns boolean - check if username and password match records
    return users.some(user => user.username === username && user.password === password);
}

// Only registered users can login
regd_users.post("/login", (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }
    
    if (authenticatedUser(username, password)) {
        let accessToken = jwt.sign({ username: username }, "access", { expiresIn: "1h" });
        req.session.authorization = { accessToken, username };
        return res.status(200).json({ message: "Login successful", accessToken });
    } else {
        return res.status(401).json({ message: "Invalid username or password. Please register first." });
    }
});

// Add or modify a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const review = req.query.review; // Review passed as query parameter
    const username = req.session.authorization.username;
    
    // Check if book exists
    if (!books[isbn]) {
        return res.status(404).json({ message: "Book not found with this ISBN" });
    }
    
    // Initialize reviews object if it doesn't exist
    if (!books[isbn].reviews) {
        books[isbn].reviews = {};
    }
    
    // Add or modify review for this user
    books[isbn].reviews[username] = review;
    
    return res.status(200).json({ 
        message: "Review added/modified successfully", 
        reviews: books[isbn].reviews 
    });
});

// Delete a book review
regd_users.delete("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const username = req.session.authorization.username;
    
    // Check if book exists
    if (!books[isbn]) {
        return res.status(404).json({ message: "Book not found with this ISBN" });
    }
    
    // Check if review exists for this user
    if (books[isbn].reviews && books[isbn].reviews[username]) {
        delete books[isbn].reviews[username];
        return res.status(200).json({ message: "Review deleted successfully" });
    } else {
        return res.status(404).json({ message: "No review found for this user on this book" });
    }
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;