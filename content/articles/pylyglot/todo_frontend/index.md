---
title: "Moving the Frontend Out of the Backend"
description: "Moving the Frontend Out of the Backend, part of the Polyglot Python with PyCharm series."
date: 2016-02-02
templateEngineOverride: md
---

> Written in 2016 and kept for reference. Tools and versions have changed since.

-   Add flask-cors to requirements.txt
    
-   todo/\_\_init\_\_.py
    
    > -   from flask.ext.cors import CORS
    > -   CORS(app)
    
-   mkdir app
    
-   Drag-drop templates/index.html app
    
-   Drag-drop static/\* app
    
-   index.html: Fix jQuery reference to ../node\_modules
    
-   todo.js
    
    > -   Search & replace /api/ to be full URL [http://localhost:5000](http://localhost:5000)
    
-   From root: python3 -m http.server 8081
    
-   Visit: [http://localhost:8081/app/](http://localhost:8081/app/)
