---
title: "ES6 Imports with Babel"
description: "In Modules with CommonJS we looked at organizing our code into modules, with imports similar to Python. That article showed NodeJS’s native module system,..."
date: 2016-02-01
templateEngineOverride: md
---

> Written in 2016 and kept for reference. Tools and versions have changed since.

In [Modules with CommonJS](../modules/) we looked at organizing our code into modules, with imports similar to Python. That article showed NodeJS’s native module system, called CommonJS. We then showed the use of Webpack to solve the problem of browsers which don’t support modules and module loaders.

In this section we look at a different system for imports, based on the emerging new standards in JavaScript. We’ll use ES6 imports, then have the [Babel transpiler](http://babeljs.io) convert our code into compliant code for Node and the browser.

> **Note**
> 
> Why say “ES6” instead of ES2015? It’s true that “ES6” is being retired as a label, now that the committee managing the specifications has switched from a version number to a time-based naming scheme. But it turns out that modules and loaders is a multi-layered tricky business, with different specs being produced over time. We’ll say “ES6 Modules” just to stay out of the details.

## Overview

-   Install and configure Babel
-   Switch modules and imports from CommonJS to ES6
-   Get Babel plugged into frontend toolchain (Mocha, Webpack, ESLint)

## Starting Point

For the code in this article, we need a starting point that contains a few pieces from earlier articles:

-   Part webpack, part ESLint, part Mocha
-   Ensure ESLint is hooked up in PyCharm
-   npm start and npm test, plus Mocha test runner

Our `index.html` file is very simple, from the Webpack article:

_ES6 Imports index.html_

```html
<!DOCTYPE html>
<html>
<head>
    <title>ES6 Imports</title>
</head>
<body>
<h1>Incrementer</h1>
<script src="bundle.js"></script>
</body>
</html>
```

The webpack configuration is also the same:

_ES6 Imports original webpack.config.js_

```js
module.exports = {
    entry: './app.js',
    output: {
        path: __dirname,
        filename: 'bundle.js'
    },
    devtool: 'source-map'
};
```

With this, Webpack bundles `app1.js` and `lib1.js` into the bundle served by `webpack-dev-server`:

_ES6 Imports original app1.js_

```js
var incrementer = require('./lib1');
var newVal = incrementer(3);
console.log('newVal', newVal);
```

_ES6 Imports lib1.js_

```js
function incrementer (i) {
    return i+1;
}

module.exports = incrementer;
```

Finally, we have our Mocha test file from the previous section:

_ES6 Imports test11.js_

```js
var describe = require('mocha').describe,
    it = require('mocha').it,
    expect = require('chai').expect,
    incrementer = require('./lib1');

describe('Hello World', function () {
    it('should increment a value', function () {
        var result = incrementer(8);
        expect(result).eql(9);
    });
});
```

## Installation

Let’s install Babel, the transpiler for modern JavaScript, along with a “loader” that lets Webpack transpile during bundling:

```bash
$ npm install --save-dev babel-preset-es2015 babel-loader
```

This gives us a `package.json` with the following added to the `devDependencies`:

_ES6 Imports package.json_

```js
{
  "name": "pylyglot",
  "version": "1.0.0",
  "description": "Series of articles for Polyglot Python with PyCharm",
  "main": "index.js",
  "scripts": {
    "start": "webpack-dev-server",
    "test": "mocha --compilers js:babel-core/register test*.js"
  },
  "repository": {
    "type": "git",
    "url": "git+ssh://git@github.com/pauleveritt/pauleveritt.github.io.git"
  },
  "author": "Paul Everitt",
  "license": "ISC",
  "bugs": {
    "url": "https://github.com/pauleveritt/pauleveritt.github.io/issues"
  },
  "homepage": "https://github.com/pauleveritt/pauleveritt.github.io#readme",
  "devDependencies": {
    "babel-loader": "^6.2.1",
    "babel-preset-es2015": "^6.3.13",
    "chai": "^3.4.1",
    "eslint": "^1.10.3",
    "mocha": "^2.3.4",
    "webpack": "^1.12.12",
    "webpack-dev-server": "^1.14.1"
  }
}
```

## ES6 Modules

Let’s change from modules and imports based on CommonJS, to modules based on ES6. First, we make an `app2.js` that uses a different import syntax:

_ES6 Imports app2.js_

```js
import incrementer from './lib2';
var newVal = incrementer(3);
console.log('newVal', newVal);
```

When we do this, PyCharm immediately freaks out. It is expecting “ECMAScript 5.1” as the JavaScript syntax. We have now given it non-valid tokens in the syntax. Thus, we need to to change Preferences -> Languages & Frameworks -> JavaScript -> JavaScript language version to `ECMAScript 6`.

At this point, ESLint also freaks out. It needs to be told the new syntax. Fortunately ESLint, like Babel, is a hugely popular and fast-moving open source project. They make it easy to work with new ES2015, ES2016, and ES2017 syntax. Let’s update our `.eslintrc` file:

_ES6 Imports .eslintrc_

```js
{
  "rules": {
    "strict": 0,
    "quotes": [
      1,
      "single"
    ]
  },
  "ecmaFeatures": {
    "modules": true
  },
  "env": {
    "browser": true,
    "jquery": true,
    "es6": true
  }
}
```

Let’s now make a `lib2.js` which exports our function using ES6 export syntax:

_ES6 Imports lib2.js_

```js
export default function incrementer (i) {
    return i+1;
}
```

In this case, nothing is importable in this module _except_ the function. Because it is a different, incompatible syntax, we can avoid the `module.exports` indirection, and put the `export default` directly on the declaration.

By saying `default` in the export, we are saying that this function is the one symbol exported. In fact, you could do the export like this:

```js
export default function (i) {
```

That is, with an anonymous, un-named function. With default exports, the name comes from the importer, not the exporter.

We now have modules that use ES6 for exporting and importing. To see if this works in Node, we can adapt our test to use ES6 imports:

_ES6 Imports test2.js_

```js
import { describe, before, it } from 'mocha';
import {expect} from 'chai';
import incrementer from './lib2';

describe('Hello World', function () {
    it('should increment a value', function () {
        var result = incrementer(8);
        expect(result).eql(9);
    });
});
```

Let’s give it a whirl:

```bash
$ npm run test2.js
```

Uh-oh, we get an error:

```bash
SyntaxError: Unexpected token import
```

It seems that Mocha, which is a Node application, can’t parse our JavaScript. Well, no kidding...it’s now written in ES6. We need something that translates “future” JavaScript (ES6 Modules) into “current” JavaScript (Node).

## Transpiling with Babel

This translation is called “transpiling” and Babel is the most-used tool for transpiling. We talk more about transpiling in [Pythonic JavaScript with ES2015](../pythonic_js/).

We need to tell Mocha to run our JavaScript – both our application code _and_ our tests , which we also want to write in the new style – through Babel. First, Babel has a configuration, since of course all the other cool kids have one:

_ES6 Imports .babelrc_

```js
{
  "presets": ["es2015"]
}
```

That configures Babel itself. To tell our PyCharm Mocha run configuration to use Babel, edit the run configuration and in `Extra Mocha options`, put this:

```
--compilers js:babel-core/register
```

Our Mocha tests now run fine. Which also means our `lib2.js` also runs. To make this change for our `npm run` script, change `package.json` to have:

```js
"test": "mocha --compilers js:babel-core/register test*.js"
```

That covers Node. What about the browser? Do we need to teach Webpack to, like Mocha, transpile code with Babel when bundling? Yes, and it is quite easy:

_ES6 Imports Second Webpack config_

```js
module.exports = {
    entry: './app2.js',
    output: {
        path: __dirname,
        filename: 'bundle.js'
    },
    module: {
        loaders: [
            {
                test: /\.js$/,
                loader: 'babel-loader'
            }
        ]
    },
    devtool: 'source-map'
};
```

We added a `modules` section and defined a `loader` for our `.js` files. This loader runs the files through the `babel-loader` software, which is a Webpack plugin for Babel. `babel-loader` uses the shared Babel settings in `.babelrc`, preventing Mocha and Webpack from keeping separate Babel settings.

## Wrapup

We are now using a tiny, wafer-thin mint of ES6: modules and imports. To get there, we needed to introduce a new tool – Babel – into the frontend toolchain and deal with the ripple effects:

-   PyCharm -> ECMAScript 6
-   ESLint
-   Mocha
-   Webpack

As you type, your CPU sure will be kept busy, transpiling and bundling the universe. There are solutions to this, but for now, trust us...it’s worth it, as you’ll see in the next article.
