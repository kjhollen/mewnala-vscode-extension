# VSCode Extension for libprocessing with Python (mewnala)

This is a rudimentary implementation of a VSCode Extension that supports the new Python work with libprocessing (mewnala). It can be used to create new mewnala projects with a simple sketch.py file and some build infrastructure set up. The basics work, but there are some caveats and more work to do!

This is built from Microsoft's template for Python Extensions for VSCode, with some implementation used from the p5.vscode Extension by Sam Lavigne and the Processing VSCode Extension by Stef Tervelde.

## Goals

- Easily create, edit, and run new sketches using mewnala in VSCode
- Adhere to workflows that are familiar for Python developers using VSCode; ensure at least no interference if not full compatibility with Microsoft's Python Extension.

## Requirements

1. VS Code 1.64.0 or greater
1. Python 3.10 or greater
1. node >= 18.17.0
1. npm >= 8.19.0 (`npm` is installed with node, check npm version, use `npm install -g npm@8.3.0` to update)
1. Microsoft's Python extension for VS Code
1. uv >= 0.11.25

## Getting Started - Building this Extension

This Extension isn't available for distribution yet, so the only way to use it is to build it yourself.

### Setting up the environment and compiling the extension

From a terminal in the project directory:

1. `npm install` to get dependencies for this extension
1. `uv venv` to set up your python environment
1. `source .venv/bin/activate` to use the environment configured by uv
1. `uv pip install nox`
1. `nox --session setup`
1. `npm run compile`

### Running and debugging the Extension

Run the `Debug Extension and Python` configuration form VS Code. That should build and debug the extension in host window.

Note: if you just want to build you can run the build task in VS Code (`ctrl`+`shift`+`B`)

More details:

1. To find `Debug Extension and Python` option, open the View menu and select Run
1. From the side panel, select Run and Debug -> Debug Extension and Python from the drop down next to the play button
1. 
1. On macOS, to override the default Python version which is very old (3.9), set the Python interpreter in the new/debug window (the one running the extension) by opening the Command palette (Cmd + Shift + P on Mac and Ctrl + Shift + P on Windows & Linux) and searching for the `Python: Select Interpreter`. Select the version that matches what you configured with venv for the project.
1. Create a new Mewnala sketch by using by command palette and searching for `Create new Mewnala Sketch` and selecting a name/location for the sketch.
1. IMPORTANT: The new sketch will try to run a task to `uv sync` in the background, but will ask for permission first and you should grant permission quickly, before VSCode auto-dismisses the popup.
1. Wait for task to finish and then hit the Python Extension's run button to see your sketch.

## TODO, open questions, known bugs

- can we automate installation of the python extension as a dependency? what does p5.vscode do with the live server extension?
- see if we can exclude the python extension and run our own
- do we need the langauge server from the template, or is it unnecessary with the Python Extension involved?
- need a way to update or run `uv sync` before a sketch is launched, right now it's too easy to accidentally not run the task that goes with a new sketch.
- selecting Python version while testing the extension is pretty wonky on macOS

## Where to find the code unique to this extension

If you want to edit, or add on

- `src/setupCommands.ts`: functionality for creating a sketch.
- `template`: folder containing a new project configuration, copied when the user wants to create a new sketch.
- `package.json`: defines key aspects of the extension, including which actions are available.

### Code from the Microsoft template

- `src/extension.ts`: sets up the language server, etc.
- `src/bundled/tool`: language server code & utilities
- `src/common`: convenience functions & utilities

## Programming Languages and Frameworks

The extension template has two parts, the extension part and language server part. The extension part is written in TypeScript, and language server part is written in Python over the [_pygls_][pygls] (Python language server) library.

For the most part you will be working on the python part of the code when using this template. You will be integrating your tool with the extension part using the [Language Server Protocol](https://microsoft.github.io/language-server-protocol). [_pygls_][pygls] currently works on the [version 3.16 of LSP](https://microsoft.github.io/language-server-protocol/specifications/specification-3-16/).

The TypeScript part handles working with VS Code and its UI. The extension template comes with few settings pre configured that can be used by your tool. If you need to add new settings to support your tool, you will have to work with a bit of TypeScript. The extension has examples for few settings that you can follow. You can also look at extensions developed by our team for some of the popular tools as reference.

1. **Optional** Install test dependencies `python -m pip install -r src/test/python_tests/requirements.txt`. You will have to install these to run tests from the Test Explorer.
1. Open `package.json`, look for and update the following things:
    1. Find and replace `mewnala-vscode-extension` with module name for your tool. This will be used internally to create settings namespace, register commands, etc. Recommendation is to use lower case version of the name, no spaces, `-` are ok. For example, replacing `mewnala-vscode-extension` with `pylint` will lead to settings looking like `pylint.args`. Another example, replacing `mewnala-vscode-extension` with `black-formatter` will make settings look like `black-formatter.args`.
    1. Find and replace `Mewnala` with display name for your tool. This is used as the title for the extension in market place, extensions view, output logs, etc. For example, for the `black` extension this is `Black Formatter`.
1. Install node packages using `npm install`.
1. Go to https://marketplace.visualstudio.com/vscode and create a publisher account if you don't already have one.
    1. Use the published name in `package.json` by replacing `Processing Foundation` with the name you registered in the marketplace.

## Features of this Template

1. A command `Mewnala: Restart Server` (command Id: `mewnala.restart`).
1. Following setting:
    - `mewnala.args`
    - `mewnala.path`
    - `mewnala.importStrategy`
    - `mewnala.interpreter`
    - `mewnala.showNotification`
1. Following triggers for extension activation:
    - On Language `python`.
    - On File with `.py` extension found in the opened workspace.
1. Following commands are registered:
    - `mewnala.restart`: Restarts the language server.
1. Output Channel for logging `Output` > `Mewnala`

## Logging and Logs

The template creates a logging Output channel that can be found under `Output` > `mytool` panel. You can control the log level running the `Developer: Set Log Level...` command from the Command Palette, and selecting your extension from the list. It should be listed using the display name for your tool. You can also set the global log level, and that will apply to all extensions and the editor.

If you need logs that involve messages between the Language Client and Language Server, you can set `"mytool.server.trace": "verbose"`, to get the messaging logs. These logs are also available `Output` > `mytool` panel.

## Adding new Settings or Commands

You can add new settings by adding details for the settings in `package.json` file. To pass this configuration to your python tool server (i.e, `lsp_server.py`) update the `settings.ts` as need. There are examples of different types of settings in that file that you can base your new settings on.

You can follow how `restart` command is implemented in `package.json` and `extension.ts` for how to add commands. You can also contribute commands from Python via the Language Server Protocol.

