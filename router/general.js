const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// Register a new user
public_users.post("/register", (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }
    
    if (isValid(username)) {
        return res.status(409).json({ message: "Username already exists. Please choose another username." });
    }
    
    users.push({ username, password });
    return res.status(201).json({ message: "User registered successfully. Please login." });
});

// Get the book list available in the shop
public_users.get('/', function (req, res) {
    res.send(JSON.stringify(books, null, 2));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
    const isbn = req.params.isbn;
    const book = books[isbn];
    
    if (book) {
        res.send(JSON.stringify(book, null, 2));
    } else {
        res.status(404).json({ message: "Book not found with this ISBN" });
    }
});

// Get book details based on author
public_users.get('/author/:author', function (req, res) {
    const authorName = req.params.author;
    const result = [];
    
    for (let id in books) {
        if (books[id].author.toLowerCase() === authorName.toLowerCase()) {
            result.push({ isbn: id, ...books[id] });
        }
    }
    
    if (result.length > 0) {
        res.send(JSON.stringify(result, null, 2));
    } else {
        res.status(404).json({ message: "No books found by this author" });
    }
});

// Get all books based on title
public_users.get('/title/:title', function (req, res) {
    const bookTitle = req.params.title;
    const result = [];
    
    for (let id in books) {
        if (books[id].title.toLowerCase() === bookTitle.toLowerCase()) {
            result.push({ isbn: id, ...books[id] });
        }
    }
    
    if (result.length > 0) {
        res.send(JSON.stringify(result, null, 2));
    } else {
        res.status(404).json({ message: "No books found with this title" });
    }
});

// Get book review
public_users.get('/review/:isbn', function (req, res) {
    const isbn = req.params.isbn;
    const book = books[isbn];
    
    if (book && book.reviews) {
        res.send(JSON.stringify(book.reviews, null, 2));
    } else if (book && !book.reviews) {
        res.send(JSON.stringify({ message: "No reviews yet for this book" }));
    } else {
        res.status(404).json({ message: "Book not found with this ISBN" });
    }
});

// ========== ASYNC/AWAIT VERSIONS FOR TASKS 10-13 ==========

// Task 10: Get all books with async/await
public_users.get('/async/books', async function (req, res) {
    try {
        const getBooks = () => {
            return new Promise((resolve) => {
                resolve(books);
            });
        };
        const allBooks = await getBooks();
        res.send(JSON.stringify(allBooks, null, 2));
    } catch (error) {
        res.status(500).json({ message: "Error fetching books" });
    }
});

// Task 11: Get book by ISBN with async/await
public_users.get('/async/isbn/:isbn', async function (req, res) {
    try {
        const isbn = req.params.isbn;
        const getBookByIsbn = () => {
            return new Promise((resolve, reject) => {
                const book = books[isbn];
                if (book) {
                    resolve(book);
                } else {
                    reject("Book not found");
                }
            });
        };
        const book = await getBookByIsbn();
        res.send(JSON.stringify(book, null, 2));
    } catch (error) {
        res.status(404).json({ message: error });
    }
});

// Task 12: Get books by author with async/await
public_users.get('/async/author/:author', async function (req, res) {
    try {
        const authorName = req.params.author;
        const getBooksByAuthor = () => {
            return new Promise((resolve) => {
                const result = [];
                for (let id in books) {
                    if (books[id].author.toLowerCase() === authorName.toLowerCase()) {
                        result.push({ isbn: id, ...books[id] });
                    }
                }
                resolve(result);
            });
        };
        const booksByAuthor = await getBooksByAuthor();
        if (booksByAuthor.length > 0) {
            res.send(JSON.stringify(booksByAuthor, null, 2));
        } else {
            res.status(404).json({ message: "No books found by this author" });
        }
    } catch (error) {
        res.status(500).json({ message: "Error fetching books" });
    }
});

// Task 13: Get books by title with async/await
public_users.get('/async/title/:title', async function (req, res) {
    try {
        const bookTitle = req.params.title;
        const getBooksByTitle = () => {
            return new Promise((resolve) => {
                const result = [];
                for (let id in books) {
                    if (books[id].title.toLowerCase() === bookTitle.toLowerCase()) {
                        result.push({ isbn: id, ...books[id] });
                    }
                }
                resolve(result);
            });
        };
        const booksByTitle = await getBooksByTitle();
        if (booksByTitle.length > 0) {
            res.send(JSON.stringify(booksByTitle, null, 2));
        } else {
            res.status(404).json({ message: "No books found with this title" });
        }
    } catch (error) {
        res.status(500).json({ message: "Error fetching books" });
    }
});

module.exports.general = public_users;