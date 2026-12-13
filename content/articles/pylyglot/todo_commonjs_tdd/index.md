---
title: "TDD for ToDoMVC"
description: "TDD for ToDoMVC, part of the Polyglot Python with PyCharm series."
date: 2016-02-02
templateEngineOverride: md
---

> Written in 2016 and kept for reference. Tools and versions have changed since.

-   `module.exports` in todo.js, var require in app.js
    
-   npm install –save-dev mocha chai jsdom
    
-   Add helper.js and test5.js as tests.js
    
-   Get rid of IIFE and $.document ready
    
-   todo.js
    
    -   In the vars: $ = require(‘jquery’)
-   test.js
    
    > -   Move template = tmpl(‘list\_todos’) into refreshToDos function
    > -   refreshToDos = require(‘./todo’);
