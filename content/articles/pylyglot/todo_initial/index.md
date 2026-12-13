---
title: "Initial ToDoMVC"
description: "In this second section, we’re going to rewrite a Flask-based ToDo application, because, hey, don’t we all love a good todo demo. In this case, we’ll model..."
date: 2016-02-02
templateEngineOverride: md
---

> Written in 2016 and kept for reference. Tools and versions have changed since.

In this second section, we’re going to rewrite a Flask-based ToDo application, because, hey, don’t we all love a good todo demo. In this case, we’ll model it after the various [ToDoMVC](http://todomvc.com) implementations. That is, our starting point will have:

-   [Flask](http://flask.pocoo.org) and [Flask-Restless](https://flask-restless.readthedocs.org/en/stable/) with SQLite
-   jQuery which fetches/updates the data and redraws the HTML using simple jQuery-based client-side templating implementation

## Python Setup

Let’s get started. We have a Flask application. We aren’t going to distribute it, so we don’t need a `setup.py`. But to keep ourselves sane, let’s make a `requirements.txt` for dependencies:

_requirements.txt Python dependencies_

```
flask-restless
flask-sqlalchemy
```
