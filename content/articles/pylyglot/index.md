---
title: "Polyglot Python with PyCharm"
description: "If you’re a long-time Python web developer, you are used to web technologies: HTML, CSS, a little JavaScript. But modern frontend web development might seem..."
date: 2015-11-27
templateEngineOverride: md
---

> Written in 2015 and kept for reference. Tools and versions have changed since.

> **Note**
> 
> This series is a work-in-progress.

If you’re a long-time Python web developer, you are used to web technologies: HTML, CSS, a little JavaScript. But modern frontend web development might seem alien and un-Pythonic.

If so, this series of articles is aimed at you. These frontend ideas are important, but you need a Python guide through the thicket. You also need a tool that can support your Python _and_ frontend development. PyCharm, with the foundation it shares with WebStorm, is uniquely suited for this.

In this series we will introduce ideas and packages in isolation, with hands-on code, screenshots, and more. Each article’s code is [in GitHub](https://github.com/pauleveritt/pauleveritt.github.io). You can file bug reportes in the [issue tracker](https://github.com/pauleveritt/pauleveritt.github.io/issues).

## Introduction to JavaScript Technologies

The frontend world has a dizzying array of choices for each unit of functionality. Let’s go through each piece, showing the minimum and explaining why you should care.

-   [Introduction](intro/)
-   [NodeJS for Python and PyCharm Developers](hello_node/)
-   [JavaScript Packaging with `package.json`](package_json/)
-   [Linting with ESLint](eslint/)
-   [Automation with `npm run` Scripts](npm_run/)
-   [Modules with CommonJS](modules/)
-   [Browser Bundling with Webpack](webpack/)
-   [Browser Debugging from PyCharm](chrome_debugging/)
-   [TDD with Mocha](mocha/)
-   [ES6 Imports with Babel](es6_imports/)
-   [Pythonic JavaScript with ES2015](pythonic_js/)
-   [DOM TDD with JSDOM](jsdom/)

## ToDo MVC Tutorial

Based on the topics covered above in isolation, we put it all together and write a ToDo application, with a Flask backend and a modern frontend. Each article builds on the previous article.

### Webinar 1

-   [Initial ToDoMVC](todo_initial/)
-   [Frontend Tooling for ToDoMVC](todo_tooling/)
-   [Moving the Frontend Out of the Backend](todo_frontend/)

### Webinar 2

-   [Bundling ToDoMVC with WebPack](todo_webpack/)
-   [ES6 Imports for ToDoMVC](todo_es6_imports/)
-   [Pythonic JavaScript for ToDoMVC](todo_pythonic_js/)
-   [TDD for ToDoMVC](todo_tdd/)
